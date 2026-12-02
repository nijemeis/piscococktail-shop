import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { money } from "@/lib/money";
import { imgSrc } from "@/lib/image-urls";
import { NEXT_STATUS, STATUS_COLOR, STATUS_LABEL, orderUrlPath, statusLabel, type OrderStatus } from "@/lib/orders";
import { stripeEnabled } from "@/lib/stripe";
import { countryName } from "@/lib/shipping";
import { addOrderNote, changeOrderStatus, saveTracking } from "@/app/admin/actions/orders";
import { ActionForm } from "@/components/admin/ActionForm";
import { SubmitButton } from "@/components/admin/SubmitButton";

const fmt = new Intl.DateTimeFormat("nl-NL", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Amsterdam" });

export default async function OrderDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = await db.order.findUnique({ where: { id }, include: { lines: true, events: { orderBy: { createdAt: "asc" } } } });
  if (!order) notFound();
  const status = order.status as OrderStatus;
  const nexts = NEXT_STATUS[status] ?? [];

  return (
    <>
      <div className="admin-head">
        <div>
          <div className="crumbs"><Link href="/admin/orders">Orders</Link><span>/</span><span className="here">{order.number}</span></div>
          <h1 style={{ marginTop: 8 }}>{order.number} <span className="tag" style={{ background: STATUS_COLOR[status], verticalAlign: "middle", marginLeft: 8 }}>{statusLabel(status)}</span></h1>
        </div>
        <div className="actions">
          <a className="btn btn-xs" href={orderUrlPath(order.number)} target="_blank" rel="noreferrer">Customer view</a>
          <a className="btn btn-xs" href={`mailto:${order.email}?subject=${encodeURIComponent(`Je bestelling ${order.number}`)}`}>Email customer</a>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 18, alignItems: "start" }}>
        <div>
          <div className="panel">
            <h2>Bottles</h2>
            <table className="table">
              <tbody>
                {order.lines.map((l) => (
                  <tr key={l.id}>
                    <td style={{ width: 54 }}>{l.imageKey ? <img className="thumb" src={imgSrc(l.imageKey, 400)} alt="" /> : <div className="thumb" />}</td>
                    <td><strong>{l.productTitle}</strong><div className="help">{l.brandName}</div></td>
                    <td className="num">{l.qty} × {money(l.unitCents)}</td>
                    <td className="num"><strong>{money(l.unitCents * l.qty)}</strong></td>
                  </tr>
                ))}
                <tr><td colSpan={3} className="num">{order.deliveryMethod === "collect" ? "Collect in Leusden" : `Shipping — ${order.zoneName}`}</td><td className="num">{order.shippingCents ? money(order.shippingCents) : "free"}</td></tr>
                <tr><td colSpan={3} className="num"><strong>Total</strong> <span className="help">incl. {money(order.vatCents)} VAT</span></td><td className="num"><strong>{money(order.totalCents)}</strong></td></tr>
              </tbody>
            </table>
            {order.customerNote && <div className="flash" style={{ background: "var(--sand)", marginTop: 14, marginBottom: 0 }}>Customer note: {order.customerNote}</div>}
          </div>

          <div className="panel">
            <h2>Customer &amp; address</h2>
            <div style={{ fontSize: 15, lineHeight: 1.6 }}>
              <strong>{order.firstName} {order.lastName}</strong>{order.company ? ` · ${order.company}` : ""}<br />
              {order.street} {order.houseNo}<br />
              {order.postcode} {order.city}, {countryName(order.country)}<br />
              <a href={`mailto:${order.email}`}>{order.email}</a>{order.phone ? <> · <a href={`tel:${order.phone}`}>{order.phone}</a></> : null}
            </div>
            <div className="help" style={{ marginTop: 10 }}>
              18+ confirmed at checkout: {order.ageConfirmed ? "yes" : "no"} · placed {fmt.format(order.createdAt)}{order.paidAt ? ` · paid ${fmt.format(order.paidAt)} via ${order.paymentMethod || "—"}` : ""}
              {order.stripePaymentIntentId && <> · <a href={`https://dashboard.stripe.com/payments/${order.stripePaymentIntentId}`} target="_blank" rel="noreferrer">Stripe payment</a></>}
            </div>
          </div>

          <div className="panel">
            <h2>History</h2>
            <div style={{ display: "grid", gap: 8 }}>
              {order.events.map((e) => (
                <div key={e.id} style={{ display: "grid", gridTemplateColumns: "150px 1fr", gap: 10, fontSize: 14 }}>
                  <span className="help">{fmt.format(e.createdAt)}</span>
                  <span><strong>{statusLabel(e.status)}</strong>{e.note ? ` — ${e.note}` : ""}</span>
                </div>
              ))}
            </div>
            <ActionForm action={addOrderNote.bind(null, order.id)} style={{ display: "flex", gap: 8, marginTop: 14 }}>
              <input className="input input-sm" name="note" placeholder="Internal note (not emailed)" />
              <SubmitButton className="btn btn-xs">Add note</SubmitButton>
            </ActionForm>
          </div>
        </div>

        <div>
          {nexts.length > 0 && (
            <div className="panel">
              <h2>Next step</h2>
              <ActionForm action={changeOrderStatus.bind(null, order.id)} className="form-grid">
                <label className="field"><span>New status</span>
                  <select className="select input-sm" name="status" defaultValue={nexts[0]}>
                    {nexts.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
                  </select>
                </label>
                {nexts.includes("shipped") && order.deliveryMethod === "ship" && (
                  <label className="field"><span>PostNL track &amp; trace code (for &quot;Verzonden&quot;)</span><input className="input input-sm" name="trackingCode" defaultValue={order.trackingCode} placeholder="3SABCD123456789" /></label>
                )}
                <label className="field"><span>Note to the customer (optional; emailed with Verzonden, Geannuleerd and Terugbetaald)</span><input className="input input-sm" name="note" /></label>
                {(nexts.includes("refunded") || nexts.includes("cancelled")) && order.stockApplied && (
                  <label className="check-row"><input type="checkbox" name="restock" defaultChecked /><span>Put the bottles back on stock when cancelling or refunding</span></label>
                )}
                {nexts.includes("refunded") && stripeEnabled() && order.stripePaymentIntentId && (
                  <label className="check-row"><input type="checkbox" name="stripeRefund" defaultChecked /><span>Also refund {money(order.totalCents)} through Stripe when marking as refunded</span></label>
                )}
                <SubmitButton className="btn btn-primary" pendingText="Updating…">Update status</SubmitButton>
              </ActionForm>
            </div>
          )}
          {order.deliveryMethod === "ship" && status !== "pending" && (
            <div className="panel">
              <h2>Tracking</h2>
              <ActionForm action={saveTracking.bind(null, order.id)} style={{ display: "flex", gap: 8 }}>
                <input className="input input-sm" name="trackingCode" defaultValue={order.trackingCode} placeholder="3SABCD123456789" />
                <SubmitButton className="btn btn-xs">Save</SubmitButton>
              </ActionForm>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
