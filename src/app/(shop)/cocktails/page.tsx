import type { Metadata } from "next";
import { db } from "@/lib/db";
import { getContent } from "@/lib/content";
import { Eyebrow } from "@/components/Icons";
import { Mountains } from "@/components/Bottle";
import { RecipeCard } from "@/components/shop/RecipeCard";

export const metadata: Metadata = { title: "Cocktailrecepten", description: "Pisco Sour, Chilcano, Peru Libre en meer: Peruaanse cocktails om thuis te maken." };

export default async function CocktailsPage() {
  const [content, recipes] = await Promise.all([getContent(), db.recipe.findMany({ where: { published: true }, orderBy: { sort: "asc" } })]);
  return (
    <section className="night" style={{ paddingBlock: "64px 120px", minHeight: "60vh" }}>
      <Mountains />
      <div className="wrap">
        <div style={{ maxWidth: 680, marginBottom: 40, display: "flex", flexDirection: "column", gap: 12 }}>
          <Eyebrow tone="lime">{content.cocktails.eyebrow}</Eyebrow>
          <h1 className="h-page">{content.cocktails.title}</h1>
          <p className="night-lead">{content.cocktails.lead}</p>
        </div>
        <div className="cocktail-grid">{recipes.map((r) => <RecipeCard key={r.id} r={r} />)}</div>
      </div>
    </section>
  );
}
