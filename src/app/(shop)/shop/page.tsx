import type { Metadata } from "next";
import Link from "next/link";
import { getProducts, type ShopFilter, type SortKey } from "@/lib/catalog";
import { Eyebrow } from "@/components/Icons";
import { ProductCard } from "@/components/shop/ProductCard";
import { SortSelect } from "@/components/shop/SortSelect";

const FILTERS: { key: ShopFilter; label: string }[] = [
  { key: "alles", label: "Alles" },
  { key: "pisco", label: "Pisco" },
  { key: "wijn", label: "Wijn" },
  { key: "aanbiedingen", label: "Aanbiedingen" },
];
const TITLES: Record<ShopFilter, string> = { alles: "Shop", pisco: "Pisco", wijn: "Peruaanse wijn", aanbiedingen: "Aanbiedingen" };

type SP = { soort?: string; q?: string; sort?: string };

function parse(sp: SP) {
  const filter = (FILTERS.some((f) => f.key === sp.soort) ? sp.soort : "alles") as ShopFilter;
  const sort = (["populair", "prijs-op", "prijs-af", "naam"].includes(sp.sort ?? "") ? sp.sort : "populair") as SortKey;
  return { filter, sort, q: (sp.q ?? "").slice(0, 80) };
}

export async function generateMetadata({ searchParams }: { searchParams: Promise<SP> }): Promise<Metadata> {
  const { filter, q } = parse(await searchParams);
  return { title: q ? `Zoeken: ${q}` : TITLES[filter], alternates: { canonical: filter === "alles" ? "/shop" : `/shop?soort=${filter}` } };
}

export default async function ShopPage({ searchParams }: { searchParams: Promise<SP> }) {
  const { filter, sort, q } = parse(await searchParams);
  const products = await getProducts({ filter, sort, q: q || undefined });
  const href = (f: ShopFilter) => {
    const p = new URLSearchParams();
    if (f !== "alles") p.set("soort", f);
    if (sort !== "populair") p.set("sort", sort);
    if (q) p.set("q", q);
    const s = p.toString();
    return s ? `/shop?${s}` : "/shop";
  };
  return (
    <div className="wrap" style={{ paddingBottom: 88 }}>
      <div className="page-head">
        <Eyebrow>{filter === "wijn" ? "Wijn uit Peru" : "Pisco uit Peru"}</Eyebrow>
        <h1 className="h-page">{q ? <>Zoekresultaten voor „{q}”</> : TITLES[filter]}</h1>
        <p className="muted">{products.length} {products.length === 1 ? "product" : "producten"}</p>
      </div>
      <div className="toolbar">
        <nav className="filters" aria-label="Soort">
          {FILTERS.map((f) => <Link key={f.key} href={href(f.key)} className="chip-btn" aria-current={f.key === filter ? "true" : undefined}>{f.label}</Link>)}
          {q && <Link href={href(filter).replace(/[?&]q=[^&]*/, "") || "/shop"} className="chip-btn">× „{q}”</Link>}
        </nav>
        <SortSelect value={sort} />
      </div>
      {products.length ? (
        <div className="product-grid">{products.map((p) => <ProductCard key={p.id} p={p} />)}</div>
      ) : (
        <div className="empty box">
          <h2 className="h-card">Niets gevonden</h2>
          <p className="muted">Probeer een andere zoekterm of bekijk alle producten.</p>
          <Link href="/shop" className="btn cta">Alle producten</Link>
        </div>
      )}
    </div>
  );
}
