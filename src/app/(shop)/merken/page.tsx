import type { Metadata } from "next";
import { getBrands } from "@/lib/catalog";
import { getContent } from "@/lib/content";
import { Eyebrow } from "@/components/Icons";
import { BrandCard } from "@/components/shop/BrandCard";

export const metadata: Metadata = { title: "Merken", description: "De Peruaanse pisco- en wijnhuizen die we zelf importeren." };

export default async function BrandsPage() {
  const [brands, content] = await Promise.all([getBrands(), getContent()]);
  return (
    <div className="wrap" style={{ paddingBottom: 88 }}>
      <div className="page-head">
        <Eyebrow>{content.brands.eyebrow}</Eyebrow>
        <h1 className="h-page">{content.brands.title}</h1>
        <p className="lead">We kennen elke producent persoonlijk en importeren rechtstreeks, zonder tussenhandel.</p>
      </div>
      <div className="brand-grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))" }}>
        {brands.map((b) => <BrandCard key={b.slug} b={b} large />)}
      </div>
    </div>
  );
}
