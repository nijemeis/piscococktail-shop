import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getProducts } from "@/lib/catalog";
import { lines } from "@/lib/text";
import { Eyebrow, Icon } from "@/components/Icons";
import { glassIcon } from "@/components/shop/RecipeCard";
import { ProductCard } from "@/components/shop/ProductCard";

async function load(slug: string) {
  const r = await db.recipe.findUnique({ where: { slug } });
  return r?.published ? r : null;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const r = await load((await params).slug);
  return r ? { title: `${r.name} recept`, description: r.intro } : {};
}

export default async function RecipePage({ params }: { params: Promise<{ slug: string }> }) {
  const r = await load((await params).slug);
  if (!r) notFound();
  const picks = (await getProducts({ filter: "pisco" })).filter((p) => !p.soldOut).slice(0, 4);
  return (
    <>
      <div className="wrap">
        <nav className="crumbs" aria-label="Kruimelpad"><Link href="/">Home</Link><span aria-hidden>/</span><Link href="/cocktails">Cocktails</Link><span aria-hidden>/</span><span>{r.name}</span></nav>
        <div className="page-head" style={{ maxWidth: 760 }}>
          <span className="cocktail-icon" style={{ background: r.tint, color: "#16232A" }}><Icon name={glassIcon(r.glass)} size={28} /></span>
          <Eyebrow>Recept · {r.minutes} min</Eyebrow>
          <h1 className="h-page">{r.name}</h1>
          <p className="lead">{r.intro}</p>
        </div>
        <div className="recipe-grid" style={{ paddingBottom: 72 }}>
          <div className="box">
            <h2 className="h-card" style={{ marginBottom: 16 }}>Wat heb je nodig</h2>
            <ul className="ingr-list">{lines(r.ingredients).map((l) => <li key={l}>{l}</li>)}</ul>
          </div>
          <div className="box">
            <h2 className="h-card" style={{ marginBottom: 16 }}>Zo maak je het</h2>
            <ol className="step-list">{lines(r.steps).map((l) => <li key={l}>{l}</li>)}</ol>
          </div>
        </div>
      </div>
      {picks.length > 0 && (
        <section className="sand section">
          <div className="wrap">
            <Eyebrow>Hier maak je hem mee</Eyebrow>
            <h2 className="h-section" style={{ margin: "6px 0 28px" }}>Pisco voor je {r.name}</h2>
            <div className="product-grid">{picks.map((p) => <ProductCard key={p.id} p={p} />)}</div>
          </div>
        </section>
      )}
    </>
  );
}
