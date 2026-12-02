import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { siteUrl } from "@/lib/stripe";

// Built per request: the Docker build has no database.
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const [products, brands, recipes, posts] = await Promise.all([
    db.product.findMany({ where: { published: true, brand: { published: true } }, select: { slug: true, updatedAt: true } }),
    db.brand.findMany({ where: { published: true }, select: { slug: true, updatedAt: true } }),
    db.recipe.findMany({ where: { published: true }, select: { slug: true, updatedAt: true } }),
    db.post.findMany({ where: { published: true }, select: { slug: true, updatedAt: true } }),
  ]);
  const pages = ["", "/shop", "/merken", "/cocktails", "/horeca", "/nieuws", "/over-pisco", "/contact", "/verzending", "/voorwaarden", "/privacy"];
  return [
    ...pages.map((p) => ({ url: `${base}${p}`, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.6 })),
    ...products.map((p) => ({ url: `${base}/product/${p.slug}`, lastModified: p.updatedAt, priority: 0.8 })),
    ...brands.map((b) => ({ url: `${base}/merken/${b.slug}`, lastModified: b.updatedAt, priority: 0.7 })),
    ...recipes.map((r) => ({ url: `${base}/cocktails/${r.slug}`, lastModified: r.updatedAt, priority: 0.5 })),
    ...posts.map((p) => ({ url: `${base}/nieuws/${p.slug}`, lastModified: p.updatedAt, priority: 0.4 })),
  ];
}
