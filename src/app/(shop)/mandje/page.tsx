import type { Metadata } from "next";
import { getZones } from "@/lib/shipping";
import { CartView } from "@/components/cart/CartView";

export const metadata: Metadata = { title: "Mandje", robots: { index: false } };

export default async function CartPage() {
  const zones = await getZones();
  const nl = zones.find((z) => z.key === "NL") ?? zones[0];
  return (
    <div className="wrap">
      <div className="page-head"><h1 className="h-page">Je mandje</h1></div>
      <CartView zone={nl ? { name: nl.name, rateCents: nl.rateCents, freeFromCents: nl.freeFromCents } : null} />
    </div>
  );
}
