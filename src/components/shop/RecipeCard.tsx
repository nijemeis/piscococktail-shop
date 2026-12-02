import Link from "next/link";
import type { Recipe } from "@prisma/client";
import { Icon, type IconName } from "@/components/Icons";

export function glassIcon(glass: string): IconName {
  return glass === "highball" ? "highball" : glass === "tumbler" ? "tumbler" : "coupe";
}

export function RecipeCard({ r }: { r: Recipe }) {
  return (
    <Link href={`/cocktails/${r.slug}`} className="cocktail-card">
      <div className="cc-top" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
        <span className="cocktail-icon" style={{ background: r.tint, color: "#16232A" }}><Icon name={glassIcon(r.glass)} size={28} /></span>
        <span className="time" style={{ fontSize: 14, color: "#AEB8B6" }}>{r.minutes} min</span>
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <h3 className="h-card">{r.name}</h3>
        <p style={{ marginTop: 10 }}>{r.intro}</p>
      </div>
      <span className="ingr">{r.summary}</span>
    </Link>
  );
}
