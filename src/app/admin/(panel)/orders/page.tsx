import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { money } from "@/lib/money";
import { ORDER_STATUSES, STATUS_COLOR, STATUS_LABEL, statusLabel, type OrderStatus } from "@/lib/orders";

const fmt = new Intl.DateTimeFormat("nl-NL", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Amsterdam" });

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ status?: string; q?: string }> }) {
  const { status, q } = await searchParams;
  const where: Prisma.OrderWhereInput = {};
  if (status && (ORDER_STATUSES as readonly string[]).includes(status)) where.status = status;
  else if (!status) where.status = { not: "pending" };
  if (q) where.OR = [{ number: { contains: q.toUpperCase() } }, { email: { contains: q, mode: "insensitive" } }, { lastName: { contains: q, mode: "insensitive" } }];
  const orders = await db.order.findMany({ where, orderBy: { createdAt: "desc" }, take: 200, include: { lines: true } });
  return (
    <>
      <div className="admin-head">
        <h1>Orders</h1>
        <form style={{ display: "flex", gap: 8 }}>
          {status && <input type="hidden" name="status" value={status} />}
          <input className="input input-sm" name="q" defaultValue={q} placeholder="Number, email, name" style={{ width: 240 }} />
          <button className="btn btn-xs" type="submit">Search</button>
        </form>
      </div>
      <div className="actions" style={{ marginBottom: 16 }}>
        <Link href="/admin/orders" className="tag" style={!status ? { background: "var(--ink)", color: "#fff" } : undefined}>All but unpaid</Link>
        {ORDER_STATUSES.map((s) => <Link key={s} href={`/admin/orders?status=${s}`} className="tag" style={status === s ? { background: "var(--ink)", color: "#fff" } : undefined}>{STATUS_LABEL[s]}</Link>)}
      </div>
      <div className="panel" style={{ overflowX: "auto" }}>
        <table className="table">
          <thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Delivery</th><th>Status</th><th className="num">Total</th><th>Placed</th></tr></thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id}>
                <td><Link href={`/admin/orders/${o.id}`}>{o.number}</Link></td>
                <td>{o.firstName} {o.lastName}<div className="help">{o.email}</div></td>
                <td>{o.lines.map((l) => `${l.qty}× ${l.productTitle}`).join(", ")}</td>
                <td>{o.deliveryMethod === "collect" ? "Collect" : o.zoneName}</td>
                <td><span className="tag" style={{ background: STATUS_COLOR[o.status as OrderStatus] }}>{statusLabel(o.status)}</span></td>
                <td className="num">{money(o.totalCents)}</td>
                <td>{fmt.format(o.createdAt)}</td>
              </tr>
            ))}
            {orders.length === 0 && <tr><td colSpan={7} className="help">Nothing here.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
