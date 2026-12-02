import type { Metadata } from "next";
import Link from "next/link";
import { ArrowSquareOut, ChartBar, ChatCircleText, Gear, Martini, Newspaper, Package, Receipt, Stack, Storefront, Tag, TextAa, Truck } from "@phosphor-icons/react/dist/ssr";
import { db } from "@/lib/db";
import { logout } from "@/app/admin/actions/auth";
import { AdminNav } from "@/components/admin/AdminNav";

export const metadata: Metadata = { title: { default: "Shop manager", template: "%s · PiscoCocktail manager" }, robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const [openOrders, newInquiries] = await Promise.all([
    db.order.count({ where: { status: { in: ["paid", "packed"] } } }),
    db.inquiry.count({ where: { handled: false } }),
  ]);
  const items = [
    { href: "/admin", label: "Dashboard", icon: <ChartBar size={18} weight="bold" aria-hidden /> },
    { href: "/admin/orders", label: "Orders", icon: <Receipt size={18} weight="bold" aria-hidden />, count: openOrders },
    { href: "/admin/inquiries", label: "Messages", icon: <ChatCircleText size={18} weight="bold" aria-hidden />, count: newInquiries },
    { href: "/admin/products", label: "Products", icon: <Package size={18} weight="bold" aria-hidden /> },
    { href: "/admin/brands", label: "Brands", icon: <Stack size={18} weight="bold" aria-hidden /> },
    { href: "/admin/recipes", label: "Cocktails", icon: <Martini size={18} weight="bold" aria-hidden /> },
    { href: "/admin/posts", label: "News", icon: <Newspaper size={18} weight="bold" aria-hidden /> },
    { href: "/admin/shipping", label: "Shipping", icon: <Truck size={18} weight="bold" aria-hidden /> },
    { href: "/admin/content", label: "Site content", icon: <TextAa size={18} weight="bold" aria-hidden /> },
    { href: "/admin/pages", label: "Pages & company", icon: <Gear size={18} weight="bold" aria-hidden /> },
    { href: "/admin/subscribers", label: "Newsletter", icon: <Tag size={18} weight="bold" aria-hidden /> },
  ];
  return (
    <div className="admin">
      <aside className="admin-side">
        <Link href="/admin" className="brand">
          <img src="/brand/logo-white.png" alt="PiscoCocktail.nl" />
          <span className="brand-sub">SHOP MANAGER</span>
        </Link>
        <AdminNav items={items} />
        <div style={{ marginTop: 26, display: "grid", gap: 4 }}>
          <a href="/" target="_blank" rel="noreferrer" className="side-link"><Storefront size={16} weight="bold" aria-hidden />View shop <ArrowSquareOut size={14} weight="bold" aria-hidden /></a>
          <form action={logout}><button type="submit" className="side-link">Log out</button></form>
        </div>
      </aside>
      <main className="admin-main">{children}</main>
    </div>
  );
}
