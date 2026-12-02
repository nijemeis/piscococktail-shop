import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { db } from "@/lib/db";
import { getContent } from "@/lib/content";
import { getProductBySlug, getRelated, kindLabel } from "@/lib/catalog";
import { money } from "@/lib/money";
import { imgSrc } from "@/lib/image-urls";
import { siteUrl } from "@/lib/stripe";
import { Eyebrow, Icon } from "@/components/Icons";
import { Mountains } from "@/components/Bottle";
import { Gallery } from "@/components/shop/Gallery";
import { ProductTabs } from "@/components/shop/ProductTabs";
import { BuyRow } from "@/components/shop/AddToCart";
import { ProductCard } from "@/components/shop/ProductCard";

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const p = await getProductBySlug((await params).slug);
  if (!p) return {};
  return {
    title: p.title,
    description: p.shortDescription || `${p.title} van ${p.brand.name}. ${kindLabel(p.kind)} direct uit Peru, verzonden vanuit Leusden.`,
    openGraph: p.images[0] ? { images: [imgSrc(p.images[0].key, 900)] } : undefined,
  };
}

export default async function ProductPage({ params }: Params) {
  const { slug } = await params;
  const p = await getProductBySlug(slug);
  if (!p) {
    // Old WooCommerce URLs (/product/hdaqc700/) move to the new slug.
    const legacy = await db.product.findUnique({ where: { legacySlug: slug }, select: { slug: true, published: true } });
    if (legacy?.published) permanentRedirect(`/product/${legacy.slug}`);
    notFound();
  }
  const [content, related] = await Promise.all([getContent(), getRelated(p.id, p.brandId, p.kind)]);
  const kind = p.kind === "wine" ? "wine" : "pisco";
  const onSale = p.compareAtCents != null && p.compareAtCents > p.priceCents;
  const soldOut = p.stock != null && p.stock <= 0;
  const badge = soldOut ? "Uitverkocht" : onSale ? "Aanbieding" : p.badge;
  const chips = [p.grape && `Druif: ${p.grape}`, p.style, p.volumeMl && `${p.volumeMl} ml`, p.abv && `${p.abv} alc.`, p.region].filter(Boolean) as string[];
  const max = Math.min(content.business.maxPerLine, p.stock ?? 99);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.title,
    brand: { "@type": "Brand", name: p.brand.name },
    sku: p.sku || undefined,
    image: p.images.map((i) => `${siteUrl()}${imgSrc(i.key, 900)}`),
    description: p.shortDescription || p.description.slice(0, 300),
    offers: {
      "@type": "Offer",
      priceCurrency: "EUR",
      price: (p.priceCents / 100).toFixed(2),
      availability: soldOut ? "https://schema.org/OutOfStock" : "https://schema.org/InStock",
      url: `${siteUrl()}/product/${p.slug}`,
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <div className="wrap">
        <nav className="crumbs" aria-label="Kruimelpad">
          <Link href="/">Home</Link><span aria-hidden>/</span>
          <Link href={`/shop?soort=${kind === "wine" ? "wijn" : "pisco"}`}>{kindLabel(kind)}</Link><span aria-hidden>/</span>
          <Link href={`/merken/${p.brand.slug}`}>{p.brand.name}</Link><span aria-hidden>/</span>
          <span>{p.title}</span>
        </nav>
        <div className="pdp">
          <Gallery images={p.images.map((i) => ({ key: i.key, alt: i.alt || p.title }))} badge={badge} badgeTone={soldOut ? "soldout" : onSale ? "sale" : "neutral"} kind={kind} labelColor={p.brand.labelColor} />
          <div className="pdp-info">
            <Link href={`/merken/${p.brand.slug}`} style={{ textDecoration: "none" }}><Eyebrow>{p.brand.name}</Eyebrow></Link>
            <h1 className="pdp-title">{p.title}</h1>
            {p.shortDescription && <p style={{ fontSize: 18, color: "var(--ink-2)" }}>{p.shortDescription}</p>}
            {chips.length > 0 && <ul className="chips">{chips.map((ch) => <li key={ch} style={{ fontSize: 14 }}>{ch}</li>)}</ul>}
            <div className="buybox">
              <div className="buybox-price">
                <strong>{money(p.priceCents)}</strong>
                {onSale && <s>{money(p.compareAtCents!)}</s>}
                <small>incl. btw en accijns</small>
              </div>
              {soldOut ? (
                <div className="stock-line out">Tijdelijk uitverkocht</div>
              ) : (
                <div className="stock-line"><Icon name="check" size={18} />Op voorraad{p.stock != null && p.stock <= 5 ? ` · nog ${p.stock}` : ""} · verzonden binnen 1–2 werkdagen</div>
              )}
              {soldOut ? (
                <Link href="/contact" className="btn btn-outline-teal">Laat me weten wanneer hij er weer is</Link>
              ) : (
                <BuyRow max={max} item={{ productId: p.id, slug: p.slug, title: p.title, brand: p.brand.name, kind, labelColor: p.brand.labelColor, imageKey: p.images[0]?.key ?? "", unitCents: p.priceCents }} />
              )}
              <div className="reassure">
                <span><Icon name="llama" size={20} />Verzonden vanuit Leusden</span>
                <span><Icon name="payment" size={20} />Veilig betalen met iDEAL</span>
                <span><Icon name="andes" size={20} />Direct uit Peru</span>
                <span><Icon name="temple" size={20} />Zakelijk bestellen? <Link href="/horeca" className="link-strong">Vraag aan</Link></span>
              </div>
            </div>
            <ProductTabs
              tabs={[
                { id: "desc", label: "Beschrijving", text: p.description || p.shortDescription },
                { id: "notes", label: "Proefnotities", text: p.tastingNotes },
                { id: "serve", label: "Serveertips", text: p.servingTips || (kind === "pisco" ? content.product.servingDefault : "") },
                { id: "ship", label: "Verzending", text: content.product.shippingText },
              ].filter((t) => t.text)}
            />
          </div>
        </div>
      </div>

      {kind === "pisco" && (
        <>
          <div className="cloth-strip" aria-hidden="true" />
          <section className="night recipe-band">
            <Mountains />
            <div className="wrap recipe-band-in">
              <div>
                <Eyebrow tone="lime">{content.product.recipeTitle}</Eyebrow>
                <h2>{content.product.recipeLine}</h2>
                <p className="night-lead" style={{ fontSize: 16 }}>{content.product.recipeText}</p>
              </div>
              <Link href={`/cocktails/${content.product.recipeSlug}`} className="btn btn-lime">Volledig recept</Link>
            </div>
          </section>
        </>
      )}

      {related.length > 0 && (
        <section className="wrap section">
          <h2 className="h-section" style={{ marginBottom: 32 }}>{related.every((r) => r.brand.slug === p.brand.slug) ? `Ook van ${p.brand.name}` : "Misschien ook lekker"}</h2>
          <div className="product-grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))" }}>
            {related.map((r) => <ProductCard key={r.id} p={r} compact />)}
          </div>
        </section>
      )}
    </>
  );
}
