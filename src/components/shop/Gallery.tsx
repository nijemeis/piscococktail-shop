"use client";

import { useState } from "react";
import { imgSrc, imgSrcSet } from "@/lib/image-urls";
import { Bottle } from "@/components/Bottle";

export function Gallery({ images, badge, badgeTone, kind, labelColor }: { images: { key: string; alt: string }[]; badge: string; badgeTone: "sale" | "soldout" | "neutral"; kind: "pisco" | "wine"; labelColor: string }) {
  const [i, setI] = useState(0);
  const cur = images[i];
  return (
    <div>
      <div className="gallery-main">
        {badge && <span className={`pc-badge${badgeTone === "sale" ? "" : ` ${badgeTone}`}`}>{badge}</span>}
        {cur ? (
          <img src={imgSrc(cur.key, 900)} srcSet={imgSrcSet(cur.key)} sizes="(max-width: 900px) 100vw, 600px" alt={cur.alt} />
        ) : (
          <Bottle kind={kind} label={labelColor} width={130} height={390} cap />
        )}
      </div>
      {images.length > 1 && (
        <div className="thumbs">
          {images.slice(0, 8).map((im, n) => (
            <button key={im.key} type="button" aria-pressed={n === i} aria-label={`Foto ${n + 1}`} onClick={() => setI(n)}>
              <img src={imgSrc(im.key, 400)} alt="" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
