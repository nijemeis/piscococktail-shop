import { db } from "./db";
import { sendMail, layout, p, button, table, esc } from "./email";
import { money } from "./money";
import { STATUS_LABEL, orderUrlPath, type OrderStatus } from "./orders";
import { siteUrl } from "./stripe";

function orderRows(o: { lines: { qty: number; productTitle: string; unitCents: number }[]; shippingCents: number; zoneName: string; deliveryMethod: string; totalCents: number; vatCents: number }): [string, string][] {
  const rows: [string, string][] = o.lines.map((l) => [`${l.qty} × ${esc(l.productTitle)}`, money(l.unitCents * l.qty)]);
  rows.push([o.deliveryMethod === "collect" ? "Afhalen in Leusden" : `Verzending (${esc(o.zoneName)})`, o.shippingCents ? money(o.shippingCents) : "gratis"]);
  rows.push(["Totaal (incl. btw en accijns)", money(o.totalCents)]);
  return rows;
}

/**
 * Idempotently mark an order as paid: record the event, take the bottles off
 * stock and email the customer and the shop.
 */
export async function markOrderPaid(orderId: string, opts: { paymentMethod?: string; paymentIntentId?: string } = {}): Promise<void> {
  const updated = await db.$transaction(async (tx) => {
    // Claim the order first: the webhook and the customer's return page can arrive at the
    // same moment, and only the one that flips pending → paid may touch stock and send mail.
    const claimed = await tx.order.updateMany({ where: { id: orderId, status: "pending" }, data: { status: "paid" } });
    if (claimed.count === 0) return null; // already processed
    const order = await tx.order.findUniqueOrThrow({ where: { id: orderId }, include: { lines: true } });
    if (!order.stockApplied) {
      for (const l of order.lines) {
        if (!l.productId) continue;
        // Only tracked stock (non-null) is decremented; never below zero.
        await tx.$executeRaw`UPDATE "Product" SET "stock" = GREATEST("stock" - ${l.qty}, 0) WHERE "id" = ${l.productId} AND "stock" IS NOT NULL`;
      }
    }
    return tx.order.update({
      where: { id: orderId },
      data: {
        status: "paid",
        paidAt: new Date(),
        stockApplied: true,
        paymentMethod: opts.paymentMethod ?? order.paymentMethod,
        stripePaymentIntentId: opts.paymentIntentId ?? order.stripePaymentIntentId,
        events: { create: { status: "paid", note: opts.paymentMethod ? `Betaald via ${opts.paymentMethod}` : "Betaald" } },
      },
      include: { lines: true },
    });
  });
  if (!updated) return;

  const base = siteUrl();
  const rows = orderRows(updated);
  await sendMail({
    to: updated.email,
    subject: `Bedankt voor je bestelling ${updated.number}`,
    html: layout(
      "Salud! Je bestelling is binnen.",
      p(`Dank je wel, ${esc(updated.firstName)}. We pakken je flessen zorgvuldig in en je hoort van ons zodra ze onderweg zijn.`) +
        table(rows) +
        p(updated.deliveryMethod === "collect"
          ? "Je hebt gekozen voor afhalen in Leusden. We nemen contact met je op om een moment af te spreken."
          : `We bezorgen op: ${esc(updated.street)} ${esc(updated.houseNo)}, ${esc(updated.postcode)} ${esc(updated.city)}. Bij de bezorging wordt je leeftijd gecontroleerd (18+).`) +
        p(`Bestelnummer: <strong>${updated.number}</strong>`) +
        button(`${base}${orderUrlPath(updated.number)}`, "Bekijk je bestelling"),
    ),
  });
  const notify = process.env.SHOP_NOTIFY_EMAIL;
  if (notify) {
    await sendMail({
      to: notify,
      subject: `Nieuwe bestelling ${updated.number} — ${money(updated.totalCents)}`,
      html: layout(
        `Nieuwe bestelling ${updated.number}`,
        table(rows) + p(`${esc(updated.firstName)} ${esc(updated.lastName)}, ${esc(updated.city)} (${updated.country}) · ${updated.deliveryMethod === "collect" ? "afhalen" : "verzenden"}${updated.customerNote ? `<br><em>${esc(updated.customerNote)}</em>` : ""}`) + button(`${base}/admin/orders/${updated.id}`, "Open in de shop manager"),
      ),
    });
  }
}

/** Change status from the shop manager; emails the customer for customer-facing steps. */
export async function setOrderStatus(orderId: string, status: OrderStatus, note = "", extra: { trackingCode?: string } = {}): Promise<void> {
  const order = await db.order.update({
    where: { id: orderId },
    data: {
      status,
      ...(status === "paid" ? { paidAt: new Date() } : {}),
      ...(extra.trackingCode !== undefined ? { trackingCode: extra.trackingCode } : {}),
      events: { create: { status, note: note || STATUS_LABEL[status] } },
    },
  });
  const base = siteUrl();
  const view = button(`${base}${orderUrlPath(order.number)}`, "Bekijk je bestelling");
  const tt = order.trackingCode
    ? ` Je track-and-trace-code is <strong>${esc(order.trackingCode)}</strong>: <a href="https://jouw.postnl.nl/track-and-trace/${encodeURIComponent(order.trackingCode)}-${encodeURIComponent(order.country)}-${encodeURIComponent(order.postcode.replace(/\s/g, ""))}">volg je pakket bij PostNL</a>.`
    : "";
  const mails: Partial<Record<OrderStatus, { subject: string; title: string; body: string }>> = {
    shipped: { subject: `${order.number} is onderweg`, title: "Je flessen zijn onderweg.", body: p(`Je pakket is overgedragen aan PostNL.${tt} Houd je legitimatie bij de hand: de bezorger controleert of je 18 jaar of ouder bent.`) },
    cancelled: { subject: `${order.number} is geannuleerd`, title: "Bestelling geannuleerd.", body: p("Je bestelling is geannuleerd. Had je al betaald, dan storten we het bedrag terug op dezelfde rekening.") },
    refunded: { subject: `${order.number} is terugbetaald`, title: "Terugbetaling verstuurd.", body: p(`We hebben ${money(order.totalCents)} teruggestort. Meestal staat het binnen een paar werkdagen op je rekening.`) },
  };
  const m = mails[status];
  if (m) await sendMail({ to: order.email, subject: m.subject, html: layout(m.title, m.body + (note ? p(`<em>${esc(note)}</em>`) : "") + view) });
}
