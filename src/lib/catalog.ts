import { cache } from "react";
import type { Prisma } from "@prisma/client";
import { db } from "./db";

export type Kind = "pisco" | "wine";

export type BrandData = {
  id: string;
  name: string;
  slug: string;
  kind: Kind;
  tagline: string;
  tint: string;
  labelColor: string;
  imageKey: string;
  productCount: number;
};

export type ProductCardData = {
  id: string;
  title: string;
  slug: string;
  kind: Kind;
  imageKey: string;
  imageAlt: string;
  badge: string;
  priceCents: number;
  compareAtCents: number | null;
  onSale: boolean;
  soldOut: boolean;
  featured: boolean;
  brand: { name: string; slug: string; labelColor: string; tint: string };
};

const cardInclude = {
  brand: true,
  images: { orderBy: { sort: "asc" as const }, take: 1 },
} satisfies Prisma.ProductInclude;

type CardRow = Prisma.ProductGetPayload<{ include: typeof cardInclude }>;

export function asKind(k: string): Kind {
  return k === "wine" ? "wine" : "pisco";
}

export function toCard(p: CardRow): ProductCardData {
  const onSale = p.compareAtCents != null && p.compareAtCents > p.priceCents;
  return {
    id: p.id,
    title: p.title,
    slug: p.slug,
    kind: asKind(p.kind),
    imageKey: p.images[0]?.key ?? "",
    imageAlt: p.images[0]?.alt || p.title,
    badge: onSale ? "Aanbieding" : p.badge,
    priceCents: p.priceCents,
    compareAtCents: onSale ? p.compareAtCents : null,
    onSale,
    soldOut: p.stock != null && p.stock <= 0,
    featured: p.featured,
    brand: { name: p.brand.name, slug: p.brand.slug, labelColor: p.brand.labelColor, tint: p.brand.tint },
  };
}

/** Deduplicated per request (header, footer and page share one query). */
export const getBrands = cache(async (): Promise<BrandData[]> => {
  const rows = await db.brand.findMany({
    where: { published: true },
    orderBy: [{ sort: "asc" }, { name: "asc" }],
    include: { _count: { select: { products: { where: { published: true } } } } },
  });
  return rows.map((b) => ({
    id: b.id,
    name: b.name,
    slug: b.slug,
    kind: asKind(b.kind),
    tagline: b.tagline,
    tint: b.tint,
    labelColor: b.labelColor,
    imageKey: b.imageKey,
    productCount: b._count.products,
  }));
});

export type ShopFilter = "alles" | "pisco" | "wijn" | "aanbiedingen";
export type SortKey = "populair" | "prijs-op" | "prijs-af" | "naam";

export async function getProducts(opts: { filter?: ShopFilter; brandSlug?: string; q?: string; sort?: SortKey; featured?: boolean; limit?: number } = {}): Promise<ProductCardData[]> {
  const where: Prisma.ProductWhereInput = { published: true, brand: { published: true } };
  if (opts.brandSlug) where.brand = { slug: opts.brandSlug, published: true };
  if (opts.filter === "pisco") where.kind = "pisco";
  if (opts.filter === "wijn") where.kind = "wine";
  if (opts.featured) where.featured = true;
  if (opts.q) {
    const q = opts.q.trim();
    where.OR = [
      { title: { contains: q, mode: "insensitive" } },
      { grape: { contains: q, mode: "insensitive" } },
      { style: { contains: q, mode: "insensitive" } },
      { description: { contains: q, mode: "insensitive" } },
      { brand: { name: { contains: q, mode: "insensitive" } } },
    ];
  }
  const rows = await db.product.findMany({ where, include: cardInclude, orderBy: [{ featured: "desc" }, { sort: "asc" }, { title: "asc" }] });
  let cards = rows.map(toCard);
  if (opts.filter === "aanbiedingen") cards = cards.filter((c) => c.onSale);
  switch (opts.sort) {
    case "prijs-op": cards.sort((a, b) => a.priceCents - b.priceCents); break;
    case "prijs-af": cards.sort((a, b) => b.priceCents - a.priceCents); break;
    case "naam": cards.sort((a, b) => a.title.localeCompare(b.title, "nl")); break;
    default: cards.sort((a, b) => Number(a.soldOut) - Number(b.soldOut)); // stable: keeps featured/sort order, sold out last
  }
  return opts.limit ? cards.slice(0, opts.limit) : cards;
}

/** Home page "toppers": featured first, then the rest, in stock only. */
export async function getToppers(limit = 8): Promise<ProductCardData[]> {
  const all = await getProducts();
  // Featured first, then pisco before wine (it is the shop's name), then the usual order.
  const rank = (c: ProductCardData) => (c.featured ? 0 : 2) + (c.kind === "pisco" ? 0 : 1);
  const inStock = all.filter((c) => !c.soldOut).map((c, i) => ({ c, i }));
  inStock.sort((a, b) => rank(a.c) - rank(b.c) || a.i - b.i);
  return inStock.slice(0, limit).map((x) => x.c);
}

export async function getProductBySlug(slug: string) {
  const p = await db.product.findUnique({
    where: { slug },
    include: { brand: true, images: { orderBy: { sort: "asc" } } },
  });
  if (!p || !p.published || !p.brand.published) return null;
  return p;
}

export async function getRelated(productId: string, brandId: string, kind: string, limit = 3): Promise<ProductCardData[]> {
  const same = await db.product.findMany({
    where: { published: true, brandId, NOT: { id: productId } },
    include: cardInclude,
    orderBy: [{ featured: "desc" }, { sort: "asc" }],
    take: limit,
  });
  let rows = same;
  if (rows.length < limit) {
    const more = await db.product.findMany({
      where: { published: true, kind, NOT: [{ id: productId }, { brandId }] },
      include: cardInclude,
      orderBy: [{ featured: "desc" }, { sort: "asc" }],
      take: limit - rows.length,
    });
    rows = rows.concat(more);
  }
  return rows.map(toCard);
}

export async function getProductCardBySlug(slug: string): Promise<ProductCardData | null> {
  const p = await db.product.findFirst({ where: { slug, published: true }, include: cardInclude });
  return p ? toCard(p) : null;
}

export function kindLabel(kind: string): string {
  return kind === "wine" ? "Wijn" : "Pisco";
}

export function productCountLabel(n: number): string {
  return `${n} ${n === 1 ? "product" : "producten"}`;
}
