/**
 * Import the catalogue from the old WooCommerce shop (piscococktail.nl) through
 * its public Store API. Safe to run again: brands match on their old category
 * slug, products on their WooCommerce id, images on their source URL. Fields
 * edited in the shop manager since the last run are overwritten only with
 * --overwrite (prices and stock are always refreshed unless --keep-prices).
 *
 *   npm run import:woo                     # from https://piscococktail.nl
 *   npm run import:woo -- --dry-run        # show what would happen
 *   npm run import:woo -- --overwrite      # also overwrite texts edited here
 *   WOO_URL=https://… npm run import:woo
 *
 * All HTML is converted to plain text, so links or scripts injected into the
 * old WordPress site are never carried over. Only the two genuine news posts
 * and the terms page are imported: the WordPress install also holds tens of
 * thousands of injected spam posts.
 */
import { db } from "../src/lib/db";
import { processAndStoreImage, newImageKey } from "../src/lib/image-processing";
import { slugify } from "../src/lib/slug";
import { htmlToText, decodeEntities } from "../src/lib/text";
import { getContent, saveContent } from "../src/lib/content";

const BASE = (process.env.WOO_URL || "https://piscococktail.nl").replace(/\/$/, "");
const args = new Set(process.argv.slice(2));
const DRY = args.has("--dry-run");
const OVERWRITE = args.has("--overwrite");
const KEEP_PRICES = args.has("--keep-prices");
const UA = "PiscoCocktail-migration/1.0";

/** Genuine posts on the old blog (everything else there is injected spam). */
const POST_IDS = [912, 881];
const TERMS_PAGE_ID = 166;
/** WooCommerce products that are not real products. */
const SKIP_NAMES = [/^testproduct$/i];

/** Card tint and illustrated-bottle label colour per brand, from the design. */
const BRAND_STYLE: Record<string, { name?: string; kind: "pisco" | "wine"; tint: string; labelColor: string; sort: number; region?: string }> = {
  dm: { kind: "pisco", tint: "#E3EADB", labelColor: "#3E5B3A", sort: 1 },
  si: { kind: "pisco", tint: "#EEDFE3", labelColor: "#7A2E4A", sort: 2 },
  ea: { kind: "pisco", tint: "#F1E0D8", labelColor: "#8C3B2E", sort: 3 },
  hda: { kind: "pisco", tint: "#DDE5EE", labelColor: "#1F3B5A", sort: 4 },
  tg: { kind: "pisco", tint: "#EDE3D4", labelColor: "#6B4E2E", sort: 5 },
  intipalka: { kind: "wine", tint: "#E6E1EC", labelColor: "#F3E7C9", sort: 6, region: "Ica" },
};

const GRAPES = ["Negra Criolla", "Quebranta", "Acholado", "Torontel", "Moscatel", "Italia", "Mollar", "Uvina", "Albilla", "Cabernet Sauvignon", "Petit Verdot", "Sauvignon Blanc", "Chardonnay", "Malbec", "Syrah", "Tannat"];
const WHITE = ["Sauvignon Blanc", "Chardonnay"];

type WooImage = { id: number; src: string; alt: string; name: string };
type WooCategory = { id: number; name: string; slug: string; description: string; image: WooImage | null; count: number };
type WooProduct = {
  id: number; name: string; slug: string; sku: string; type: string;
  short_description: string; description: string;
  prices: { price: string; regular_price: string; sale_price: string; currency_minor_unit: number };
  is_in_stock: boolean; stock_availability?: { text: string; class: string };
  images: WooImage[]; categories: { id: number; name: string; slug: string }[];
};

async function getJson<T>(path: string): Promise<{ data: T; totalPages: number }> {
  const res = await fetch(`${BASE}${path}`, { headers: { "User-Agent": UA, Accept: "application/json" } });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} for ${path}`);
  return { data: (await res.json()) as T, totalPages: Number(res.headers.get("x-wp-totalpages") || 1) };
}

async function getAll<T>(path: string): Promise<T[]> {
  const out: T[] = [];
  for (let page = 1; ; page++) {
    const sep = path.includes("?") ? "&" : "?";
    const { data, totalPages } = await getJson<T[]>(`${path}${sep}per_page=100&page=${page}`);
    out.push(...data);
    if (page >= totalPages || data.length === 0) break;
  }
  return out;
}

const allowedImageHost = new URL(BASE).host;
async function importImage(src: string): Promise<{ key: string; width: number; height: number } | null> {
  const url = new URL(src);
  if (url.host !== allowedImageHost) { console.warn(`  ! skipped image from another host: ${src}`); return null; }
  const res = await fetch(url, { headers: { "User-Agent": UA } });
  if (!res.ok) { console.warn(`  ! image ${res.status}: ${src}`); return null; }
  const type = res.headers.get("content-type") || "";
  if (!type.startsWith("image/")) { console.warn(`  ! not an image (${type}): ${src}`); return null; }
  return processAndStoreImage(Buffer.from(await res.arrayBuffer()), newImageKey());
}

function cents(minor: string, unit: number): number {
  const n = Number(minor);
  return Math.round(unit === 2 ? n : n * 10 ** (2 - unit));
}

function stockFrom(p: WooProduct): number | null {
  if (!p.is_in_stock) return 0;
  const m = /(\d+)/.exec(p.stock_availability?.text ?? "");
  return m ? Number(m[1]) : null;
}

/** "Hacienda del Abuelo Quebranta Clasico 700ml" → "Quebranta Clasico 700 ml" (the brand is shown separately). */
function cleanTitle(name: string, brand: string): string {
  let t = decodeEntities(name).replace(/(\d)\s*ml\b/gi, "$1 ml").replace(/\s+/g, " ").trim();
  if (t.toLowerCase().startsWith(brand.toLowerCase() + " ")) t = t.slice(brand.length).trim();
  return t.replace(/\bNo\s?1\b/, "No 1");
}

function detailsFrom(title: string, kind: "pisco" | "wine") {
  const grape = GRAPES.find((g) => title.toLowerCase().includes(g.toLowerCase())) ?? "";
  const vol = /(\d{3,4})\s?ml/i.exec(title);
  let style = "";
  if (kind === "pisco") style = /mosto verde/i.test(title) ? "Mosto Verde" : grape === "Acholado" ? "Acholado" : grape ? "Puro" : "";
  else style = /ros[eé]/i.test(title) ? "Rosé" : WHITE.includes(grape) ? "Wit" : grape ? "Rood" : "";
  return { grape: grape === "Acholado" ? "" : grape, style, volumeMl: vol ? Number(vol[1]) : kind === "wine" ? 750 : null };
}

/** Split WooCommerce texts into description and tasting notes. */
function textsFrom(p: WooProduct) {
  let description = htmlToText(p.description);
  let short = htmlToText(p.short_description);
  let tasting = "";
  const norm = (s: string) => s.replace(/\s+/g, " ").trim().toLowerCase();
  // A "Tasting notes" / "Wine tasting" heading anywhere splits description from tasting notes.
  const m = /^(tasting notes|wine tasting|proefnotities)\s*:?\s*$/im.exec(description);
  if (m) {
    tasting = description.slice(m.index + m[0].length).trim();
    description = description.slice(0, m.index).trim();
  }
  // A short description that is itself headed "Tasting notes" is tasting notes.
  const hs = /^(tasting notes|wine tasting|proefnotities)\s*:?\s*\n+/i.exec(short);
  if (hs) { short = short.slice(hs[0].length).trim(); if (!tasting) tasting = short; }
  if (!tasting && /^(colou?r|kleur|aroma|smell|taste)\s*[–:-]/im.test(short)) tasting = short;
  if (short && norm(short) === norm(description)) description = "";
  if (tasting && (norm(short) === norm(tasting) || norm(tasting).startsWith(norm(short)))) short = "";
  if (short && short.length > 220) { description = description || short; short = ""; }
  return { description, shortDescription: short, tastingNotes: tasting };
}

async function importBrands() {
  const cats = await getAll<WooCategory>("/wp-json/wc/store/v1/products/categories");
  const map = new Map<number, string>(); // woo category id → brand id
  for (const c of cats) {
    if (c.slug === "uncategorized" || c.count === 0) continue;
    const style = BRAND_STYLE[c.slug] ?? { kind: "pisco" as const, tint: "#EDE3D4", labelColor: "#6B4E2E", sort: 50 };
    const name = decodeEntities(c.name);
    const story = htmlToText(c.description);
    const existing = await db.brand.findUnique({ where: { legacySlug: c.slug } });
    console.log(`${existing ? "update" : "create"} brand ${name} (${c.slug})`);
    if (DRY) { map.set(c.id, existing?.id ?? `dry-${c.slug}`); continue; }
    let imageKey = existing?.imageKey ?? "";
    if (!imageKey && c.image?.src) imageKey = (await importImage(c.image.src))?.key ?? "";
    const base = { kind: style.kind, tint: style.tint, labelColor: style.labelColor, sort: style.sort, region: style.region ?? "" };
    const brand = existing
      ? await db.brand.update({ where: { id: existing.id }, data: { imageKey, ...(OVERWRITE ? { ...base, name, story } : {}) } })
      : await db.brand.create({ data: { ...base, name, slug: slugify(name), legacySlug: c.slug, story, imageKey } });
    map.set(c.id, brand.id);
  }
  return map;
}

async function importProducts(brandIds: Map<number, string>) {
  const products = await getAll<WooProduct>("/wp-json/wc/store/v1/products?orderby=menu_order&order=asc");
  let created = 0, updated = 0, skipped = 0, images = 0;
  for (const [i, p] of products.entries()) {
    if (SKIP_NAMES.some((r) => r.test(p.name.trim()))) { console.log(`skip ${p.name} (#${p.id})`); skipped++; continue; }
    const cat = p.categories.find((c) => brandIds.has(c.id));
    if (!cat) { console.warn(`! ${p.name} (#${p.id}) has no brand category, skipped`); skipped++; continue; }
    const brandId = brandIds.get(cat.id)!;
    const brandName = decodeEntities(cat.name);
    const kind = BRAND_STYLE[cat.slug]?.kind ?? "pisco";
    const title = cleanTitle(p.name, brandName);
    const unit = p.prices.currency_minor_unit ?? 2;
    const price = cents(p.prices.price, unit);
    const regular = cents(p.prices.regular_price, unit);
    const texts = textsFrom(p);
    const details = detailsFrom(p.name, kind);
    const commerce = { priceCents: price, compareAtCents: regular > price ? regular : null, stock: stockFrom(p) };
    const editable = { title, kind, brandId, sku: p.sku || "", ...texts, ...details };

    const existing = await db.product.findUnique({ where: { wooId: p.id }, include: { images: true } });
    console.log(`${existing ? "update" : "create"} ${brandName} — ${title}: € ${(price / 100).toFixed(2)}${commerce.compareAtCents ? ` (was € ${(regular / 100).toFixed(2)})` : ""}, stock ${commerce.stock ?? "n/a"}, ${p.images.length} image(s)`);
    if (DRY) continue;

    let id: string;
    if (existing) {
      await db.product.update({ where: { id: existing.id }, data: { ...(KEEP_PRICES ? {} : commerce), ...(OVERWRITE ? editable : {}), legacySlug: p.slug } });
      id = existing.id;
      updated++;
    } else {
      let slug = slugify(`${brandName} ${title}`);
      if (await db.product.findUnique({ where: { slug } })) slug = `${slug}-${p.id}`;
      id = (await db.product.create({ data: { ...editable, ...commerce, wooId: p.id, legacySlug: p.slug, slug, sort: i, published: true } })).id;
      created++;
    }

    const have = new Set((existing?.images ?? []).map((im) => im.sourceUrl));
    let sort = existing?.images.length ?? 0;
    for (const im of p.images) {
      if (have.has(im.src)) continue;
      const stored = await importImage(im.src);
      if (!stored) continue;
      await db.productImage.create({ data: { productId: id, key: stored.key, width: stored.width, height: stored.height, sourceUrl: im.src, alt: decodeEntities(im.alt || `${brandName} ${title}`), sort: sort++ } });
      images++;
    }
  }
  console.log(`\nProducts: ${created} created, ${updated} updated, ${skipped} skipped, ${images} images imported.`);
}

type WpPost = { id: number; slug: string; date: string; title: { rendered: string }; content: { rendered: string }; excerpt: { rendered: string }; featured_media: number };

async function importPosts() {
  for (const id of POST_IDS) {
    let post: WpPost;
    try { post = (await getJson<WpPost>(`/wp-json/wp/v2/posts/${id}`)).data; } catch (e) { console.warn(`! post ${id}: ${e instanceof Error ? e.message : e}`); continue; }
    const title = decodeEntities(post.title.rendered);
    const body = htmlToText(post.content.rendered);
    const excerpt = htmlToText(post.excerpt.rendered).replace(/\s*\[…\]|\s*\[&hellip;\]/g, "…").slice(0, 280);
    console.log(`post: ${title}`);
    if (DRY) continue;
    let imageKey = "";
    const existing = await db.post.findUnique({ where: { wpId: id } });
    if (!existing?.imageKey && post.featured_media) {
      try {
        const media = (await getJson<{ source_url: string }>(`/wp-json/wp/v2/media/${post.featured_media}`)).data;
        imageKey = (await importImage(media.source_url))?.key ?? "";
      } catch {}
    }
    const data = { title, body, excerpt, publishedAt: new Date(post.date) };
    if (existing) await db.post.update({ where: { id: existing.id }, data: { ...(OVERWRITE ? data : {}), ...(imageKey ? { imageKey } : {}) } });
    else await db.post.create({ data: { ...data, wpId: id, slug: slugify(post.slug || title), imageKey } });
  }
}

async function importTerms() {
  const content = await getContent();
  if (content.pages.terms && !OVERWRITE) { console.log("terms: already filled in, kept"); return; }
  try {
    const page = (await getJson<{ content: { rendered: string } }>(`/wp-json/wp/v2/pages/${TERMS_PAGE_ID}`)).data;
    const text = htmlToText(page.content.rendered);
    console.log(`terms: ${text.length} characters`);
    if (!DRY && text) await saveContent({ pages: { terms: text } });
  } catch (e) {
    console.warn(`! terms page: ${e instanceof Error ? e.message : e}`);
  }
}

async function main() {
  console.log(`Importing from ${BASE}${DRY ? " (dry run)" : ""}\n`);
  const brands = await importBrands();
  await importProducts(brands);
  await importPosts();
  await importTerms();
}

main()
  .catch((e) => { console.error(e); process.exitCode = 1; })
  .finally(() => db.$disconnect());
