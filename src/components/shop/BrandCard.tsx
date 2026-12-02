import Link from "next/link";
import { kindLabel, productCountLabel, type BrandData } from "@/lib/catalog";
import { imgSrc, imgSrcSet } from "@/lib/image-urls";
import { Bottle } from "@/components/Bottle";

/** Brand tile: the brand photo when one is uploaded, otherwise a drawn bottle in the brand's colours. */
export function BrandCard({ b, large = false }: { b: BrandData; large?: boolean }) {
  return (
    <Link href={`/merken/${b.slug}`} className="brand-card">
      <div className="brand-card-art" style={{ background: b.tint, height: large ? 200 : undefined }}>
        {b.imageKey ? (
          <img src={imgSrc(b.imageKey, 400)} srcSet={imgSrcSet(b.imageKey)} sizes={large ? "(max-width: 640px) 100vw, 320px" : "200px"} alt="" loading="lazy" />
        ) : (
          <div style={{ marginBottom: -6 }}><Bottle kind={b.kind} label={b.labelColor} width={large ? 66 : 54} height={large ? 170 : 132} /></div>
        )}
      </div>
      <div className="brand-card-body">
        <strong>{b.name}</strong>
        <span>{kindLabel(b.kind)} · {productCountLabel(b.productCount)}</span>
        {large && b.tagline && <p className="muted" style={{ fontSize: 15, marginTop: 8 }}>{b.tagline}</p>}
      </div>
    </Link>
  );
}
