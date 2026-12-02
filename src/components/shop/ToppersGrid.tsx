"use client";

import { useState } from "react";
import type { ProductCardData } from "@/lib/catalog";
import { Eyebrow } from "@/components/Icons";
import { ProductCard } from "./ProductCard";

const FILTERS = [
  { key: "alles", label: "Alles" },
  { key: "pisco", label: "Pisco" },
  { key: "wijn", label: "Wijn" },
  { key: "aanbiedingen", label: "Aanbiedingen" },
] as const;

export function ToppersGrid({ products, eyebrow, title }: { products: ProductCardData[]; eyebrow: string; title: string }) {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["key"]>("alles");
  const inStock = products.filter((p) => !p.soldOut);
  const shown = inStock
    .filter((p) => filter === "alles" || (filter === "pisco" && p.kind === "pisco") || (filter === "wijn" && p.kind === "wine") || (filter === "aanbiedingen" && p.onSale))
    .slice(0, 8);
  return (
    <>
      <div className="between" style={{ marginBottom: 28, gap: 16 }}>
        <div>
          <Eyebrow>{eyebrow}</Eyebrow>
          <h2 id="toppers-title" className="h-section" style={{ marginTop: 6 }}>{title}</h2>
        </div>
        <div role="group" aria-label="Filter" className="filters">
          {FILTERS.map((f) => (
            <button key={f.key} type="button" className="chip-btn" aria-pressed={filter === f.key} onClick={() => setFilter(f.key)}>{f.label}</button>
          ))}
        </div>
      </div>
      {shown.length ? (
        <div className="product-grid">{shown.map((p) => <ProductCard key={p.id} p={p} />)}</div>
      ) : (
        <p className="muted">Op dit moment geen producten in deze selectie.</p>
      )}
    </>
  );
}
