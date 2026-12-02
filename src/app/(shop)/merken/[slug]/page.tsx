import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getProducts, kindLabel } from "@/lib/catalog";
import { blocks } from "@/lib/text";
import { imgSrc } from "@/lib/image-urls";
import { Eyebrow } from "@/components/Icons";
import { Bottle } from "@/components/Bottle";
import { ProductCard } from "@/components/shop/ProductCard";

async function load(slug: string) {
  const b = await db.brand.findUnique({ where: { slug } });
  return b?.published ? b : null;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const b = await load((await params).slug);
  if (!b) return {};
  return { title: b.name, description: b.tagline || `${kindLabel(b.kind)} van ${b.name}, direct geïmporteerd uit Peru.` };
}

export default async function BrandPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const brand = await load(slug);
  if (!brand) notFound();
  const products = await getProducts({ brandSlug: slug });
  const kind = brand.kind === "wine" ? "wine" : "pisco";
  return (
    <div className="wrap" style={{ paddingBottom: 88 }}>
      <nav className="crumbs" aria-label="Kruimelpad">
        <Link href="/">Home</Link><span aria-hidden>/</span><Link href="/merken">Merken</Link><span aria-hidden>/</span><span>{brand.name}</span>
      </nav>
      <div className="story" style={{ paddingBlock: "32px 56px", gap: 48 }}>
        <div className="story-copy">
          <Eyebrow>{kindLabel(kind)}{brand.region ? ` · ${brand.region}` : ""}</Eyebrow>
          <h1 className="h-page">{brand.name}</h1>
          {brand.tagline && <p className="lead">{brand.tagline}</p>}
          <div className="prose">{blocks(brand.story).map((b, i) => (b.type === "h" ? <h2 key={i}>{b.text}</h2> : <p key={i}>{b.text}</p>))}</div>
        </div>
        <div className="story-art" style={{ background: brand.tint, height: 380, display: "flex", alignItems: "flex-end", justifyContent: "center" }}>
          {brand.imageKey ? (
            <img src={imgSrc(brand.imageKey, 900)} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          ) : (
            <div style={{ marginBottom: -8 }}><Bottle kind={kind} label={brand.labelColor} width={110} height={300} cap /></div>
          )}
        </div>
      </div>
      <h2 className="h-section" style={{ marginBottom: 24 }}>Alles van {brand.name}</h2>
      {products.length ? (
        <div className="product-grid">{products.map((p) => <ProductCard key={p.id} p={p} />)}</div>
      ) : (
        <p className="muted">Nog geen producten van dit merk in de shop.</p>
      )}
    </div>
  );
}
