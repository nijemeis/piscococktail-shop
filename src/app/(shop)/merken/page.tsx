import type { Metadata } from "next";
import Link from "next/link";
import { getBrands, kindLabel, productCountLabel } from "@/lib/catalog";
import { getContent } from "@/lib/content";
import { Eyebrow } from "@/components/Icons";
import { Bottle } from "@/components/Bottle";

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
        {brands.map((b) => (
          <Link key={b.slug} href={`/merken/${b.slug}`} className="brand-card">
            <div className="brand-card-art" style={{ background: b.tint, height: 200 }}>
              <div style={{ marginBottom: -6 }}><Bottle kind={b.kind} label={b.labelColor} width={66} height={170} /></div>
            </div>
            <div className="brand-card-body">
              <strong>{b.name}</strong>
              <span>{kindLabel(b.kind)} · {productCountLabel(b.productCount)}</span>
              {b.tagline && <p className="muted" style={{ fontSize: 15, marginTop: 8 }}>{b.tagline}</p>}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
