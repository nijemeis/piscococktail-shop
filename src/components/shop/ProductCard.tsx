import Link from "next/link";
import type { ProductCardData } from "@/lib/catalog";
import { money } from "@/lib/money";
import { imgSrc, imgSrcSet } from "@/lib/image-urls";
import { Bottle } from "@/components/Bottle";
import { AddRoundButton, AddToCartButton } from "./AddToCart";

export function cartItem(p: ProductCardData) {
  return { productId: p.id, slug: p.slug, title: p.title, brand: p.brand.name, kind: p.kind, labelColor: p.brand.labelColor, imageKey: p.imageKey, unitCents: p.priceCents };
}

export function ProductMedia({ p, sizes = "(max-width: 640px) 50vw, 300px" }: { p: ProductCardData; sizes?: string }) {
  if (p.imageKey) return <img src={imgSrc(p.imageKey, 400)} srcSet={imgSrcSet(p.imageKey)} sizes={sizes} alt={p.imageAlt} loading="lazy" />;
  return <Bottle kind={p.kind} label={p.brand.labelColor} />;
}

export function ProductCard({ p, compact }: { p: ProductCardData; compact?: boolean }) {
  const badge = p.soldOut ? "Uitverkocht" : p.badge;
  return (
    <article className={`product-card${compact ? " compact" : ""}`}>
      <div className="pc-media" style={compact ? { background: "#F0EBE3" } : undefined}>
        {badge && <span className={`pc-badge${p.soldOut ? " soldout" : p.onSale ? "" : " neutral"}`}>{badge}</span>}
        <ProductMedia p={p} />
      </div>
      <div className="pc-body">
        <span className="pc-brand">{p.brand.name}</span>
        <h3 className="pc-title"><Link href={`/product/${p.slug}`}>{p.title}</Link></h3>
        {compact ? (
          <div className="pc-foot">
            <strong style={{ fontSize: 20 }}>{money(p.priceCents)}</strong>
            {!p.soldOut && <AddRoundButton item={cartItem(p)} />}
          </div>
        ) : (
          <>
            <div className="pc-price">
              <strong>{money(p.priceCents)}</strong>
              {p.compareAtCents && <s>{money(p.compareAtCents)}</s>}
            </div>
            {p.soldOut ? (
              <Link href={`/product/${p.slug}`} className="btn btn-md btn-outline-teal" style={{ position: "relative", zIndex: 2, marginTop: 8 }}>Bekijk product</Link>
            ) : (
              <AddToCartButton item={cartItem(p)} />
            )}
          </>
        )}
      </div>
    </article>
  );
}
