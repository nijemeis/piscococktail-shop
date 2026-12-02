import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { money } from "@/lib/money";
import { imgSrc } from "@/lib/image-urls";
import { stripe, stripeEnabled } from "@/lib/stripe";
import { markOrderPaid } from "@/lib/order-service";
import { STATUS_LABEL, TIMELINE, orderToken, statusLabel, type OrderStatus } from "@/lib/orders";
import { Eyebrow } from "@/components/Icons";
import { ClearCart } from "@/components/cart/ClearCart";

export const metadata: Metadata = { title: "Je bestelling", robots: { index: false } };

/**
 * Order page. Reachable with the order number plus either the Stripe session id
 * (right after paying), the signed token from the emails, or the email address on the order, so numbers alone don't leak orders.
 */
export default async function OrderPage({ params, searchParams }: { params: Promise<{ number: string }>; searchParams: Promise<{ session_id?: string; mock?: string; email?: string; t?: string }> }) {
  const [{ number }, sp] = await Promise.all([params, searchParams]);
  let order = await db.order.findUnique({ where: { number }, include: { lines: true } });
  if (!order) notFound();

  const viaSession = !!sp.session_id && sp.session_id === order.stripeSessionId;
  const viaToken = !!sp.t && sp.t === orderToken(order.number);
  const viaEmail = !!sp.email && sp.email.trim().toLowerCase() === order.email;
  const viaMock = sp.mock === "1" && !stripeEnabled() && Date.now() - order.createdAt.getTime() < 30 * 60_000;
  if (!viaSession && !viaToken && !viaEmail && !viaMock) return <LookupForm number={number} wrong={!!sp.email} />;

  // The webhook is the source of truth, but if the customer is back before it arrived, check Stripe directly.
  if (viaSession && order.status === "pending" && stripeEnabled()) {
    try {
      const s = await stripe().checkout.sessions.retrieve(sp.session_id!);
      if (s.payment_status === "paid") {
        await markOrderPaid(order.id, { paymentIntentId: typeof s.payment_intent === "string" ? s.payment_intent : s.payment_intent?.id });
        order = (await db.order.findUnique({ where: { number }, include: { lines: true } }))!;
      }
    } catch {}
  }

  const paid = order.status !== "pending" && order.status !== "cancelled";
  const reached = TIMELINE.indexOf(order.status as OrderStatus);
  return (
    <div className="wrap-narrow" style={{ paddingBlock: "40px 88px" }}>
      {paid && <ClearCart />}
      <div className="stack">
        <Eyebrow>Bestelling {order.number}</Eyebrow>
        <h1 className="h-page">{paid ? `Salud, ${order.firstName}!` : order.status === "cancelled" ? "Bestelling geannuleerd" : "We wachten op je betaling"}</h1>
        <p className="lead">
          {paid
            ? `Bedankt voor je bestelling. Je krijgt een bevestiging op ${order.email}. ${order.deliveryMethod === "collect" ? "We nemen contact met je op om een afhaalmoment af te spreken." : "We sturen je een mail zodra je pakket onderweg is."}`
            : order.status === "cancelled"
              ? "Deze bestelling is niet betaald of is geannuleerd. Je kunt opnieuw bestellen vanuit je mandje."
              : "Zodra de betaling binnen is, zie je dat hier. Ververs de pagina over een paar seconden."}
        </p>
        {paid && (
          <ol className="timeline" aria-label="Status">
            {TIMELINE.map((s, i) => <li key={s} data-done={i <= reached || order.status === "delivered"}>{STATUS_LABEL[s]}</li>)}
          </ol>
        )}
        {order.trackingCode && (
          <p className="notice notice-info">Track &amp; trace: <a href={`https://jouw.postnl.nl/track-and-trace/${encodeURIComponent(order.trackingCode)}-${order.country}-${order.postcode.replace(/\s/g, "")}`} target="_blank" rel="noopener">{order.trackingCode}</a></p>
        )}
        <div className="summary" style={{ position: "static" }}>
          <h2>Overzicht</h2>
          <div className="mini-lines">
            {order.lines.map((l) => (
              <div key={l.id} className="mini-line">
                {l.imageKey ? <img src={imgSrc(l.imageKey, 400)} alt="" /> : <span className="ph" />}
                <span className="grow">{l.qty} × {l.productTitle}</span>
                <span>{money(l.unitCents * l.qty)}</span>
              </div>
            ))}
          </div>
          <div className="sum-row" style={{ borderTop: "1px solid var(--line-2)", paddingTop: 14 }}><span>{order.deliveryMethod === "collect" ? "Afhalen in Leusden" : `Verzending (${order.zoneName})`}</span><span>{order.shippingCents ? money(order.shippingCents) : "gratis"}</span></div>
          <div className="sum-row total"><span>Totaal</span><span>{money(order.totalCents)}</span></div>
          <p className="sum-note">Status: {statusLabel(order.status)}{order.deliveryMethod === "ship" ? ` · bezorgen op ${order.street} ${order.houseNo}, ${order.postcode} ${order.city}` : ""}</p>
        </div>
        <div className="row"><Link href="/shop" className="btn btn-outline">Verder winkelen</Link><Link href="/cocktails" className="btn cta">Cocktailrecepten</Link></div>
      </div>
    </div>
  );
}

function LookupForm({ number, wrong }: { number: string; wrong: boolean }) {
  return (
    <div className="wrap-narrow" style={{ paddingBlock: "56px 88px" }}>
      <form className="box f-grid" method="get">
        <h1 className="h-card">Bestelling {number} bekijken</h1>
        <p className="muted">Vul het e-mailadres in waarmee je hebt besteld.</p>
        {wrong && <p className="notice notice-err">Dat e-mailadres hoort niet bij deze bestelling.</p>}
        <label className="f-field"><span>E-mailadres</span><input className="f-input" type="email" name="email" required autoComplete="email" /></label>
        <button type="submit" className="btn cta">Bekijken</button>
      </form>
    </div>
  );
}
