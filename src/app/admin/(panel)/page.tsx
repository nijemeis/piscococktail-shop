import Link from "next/link";
import { db } from "@/lib/db";
import { money } from "@/lib/money";
import { STATUS_COLOR, statusLabel, type OrderStatus } from "@/lib/orders";
import { stripeEnabled } from "@/lib/stripe";

const fmt = new Intl.DateTimeFormat("nl-NL", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Amsterdam" });

export default async function Dashboard() {
  const since = new Date(Date.now() - 30 * 86400_000);
  const [toPack, toShip, inquiries, recent, revenue, products, lowStock] = await Promise.all([
    db.order.count({ where: { status: "paid" } }),
    db.order.count({ where: { status: "packed" } }),
    db.inquiry.count({ where: { handled: false } }),
    db.order.findMany({ where: { status: { not: "pending" } }, orderBy: { createdAt: "desc" }, take: 8, include: { lines: true } }),
    db.order.aggregate({ _sum: { totalCents: true }, _count: true, where: { paidAt: { gte: since }, status: { notIn: ["pending", "cancelled", "refunded"] } } }),
    db.product.count({ where: { published: true } }),
    db.product.findMany({ where: { published: true, stock: { not: null, lte: 3 } }, orderBy: { stock: "asc" }, select: { id: true, title: true, stock: true } }),
  ]);
  return (
    <>
      <div className="admin-head"><h1>Hola!</h1><Link href="/admin/products/new" className="btn btn-primary">+ New product</Link></div>
      {!stripeEnabled() && <div className="flash" style={{ background: "var(--sand)" }}>Stripe isn&apos;t configured: the checkout runs in test mode and marks orders paid immediately. Set STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET before going live.</div>}
      <div className="kpi">
        <Link href="/admin/orders?status=paid" className="panel"><div className="v">{toPack}</div><div className="l">paid, to pack</div></Link>
        <Link href="/admin/orders?status=packed" className="panel"><div className="v">{toShip}</div><div className="l">packed, to ship</div></Link>
        <Link href="/admin/inquiries" className="panel"><div className="v">{inquiries}</div><div className="l">messages to answer</div></Link>
        <div className="panel"><div className="v">{money(revenue._sum.totalCents ?? 0)}</div><div className="l">{revenue._count} orders in the last 30 days</div></div>
        <Link href="/admin/products" className="panel"><div className="v">{products}</div><div className="l">products in the shop</div></Link>
      </div>
      {lowStock.length > 0 && (
        <div className="panel" style={{ marginTop: 18 }}>
          <h2>Low stock</h2>
          <div className="actions">{lowStock.map((p) => <Link key={p.id} href={`/admin/products/${p.id}`} className="tag" style={{ background: p.stock === 0 ? "#F1D2CE" : "#F3E7C9" }}>{p.title}: {p.stock}</Link>)}</div>
        </div>
      )}
      <div className="panel" style={{ marginTop: 18 }}>
        <h2>Latest orders</h2>
        <div style={{ overflowX: "auto" }}>
          <table className="table">
            <thead><tr><th>Order</th><th>Customer</th><th>Bottles</th><th>Status</th><th className="num">Total</th><th>Placed</th></tr></thead>
            <tbody>
              {recent.map((o) => (
                <tr key={o.id}>
                  <td><Link href={`/admin/orders/${o.id}`}>{o.number}</Link></td>
                  <td>{o.firstName} {o.lastName}<div className="help">{o.city}, {o.country}</div></td>
                  <td>{o.lines.reduce((s, l) => s + l.qty, 0)}</td>
                  <td><span className="tag" style={{ background: STATUS_COLOR[o.status as OrderStatus] }}>{statusLabel(o.status)}</span></td>
                  <td className="num">{money(o.totalCents)}</td>
                  <td>{fmt.format(o.createdAt)}</td>
                </tr>
              ))}
              {recent.length === 0 && <tr><td colSpan={6} className="help">No orders yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
