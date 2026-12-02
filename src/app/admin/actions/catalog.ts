"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { slugify } from "@/lib/slug";
import { parseMoney } from "@/lib/money";
import { processAndStoreImage, deleteImageRenditions, newImageKey } from "@/lib/images";

export type ActionState = { ok?: string; error?: string } | null;

function str(form: FormData, key: string): string {
  return String(form.get(key) ?? "").trim();
}
function bool(form: FormData, key: string): boolean {
  return form.get(key) === "on" || form.get(key) === "true";
}
function num(form: FormData, key: string, fallback = 0): number {
  const n = Number(form.get(key));
  return Number.isFinite(n) ? n : fallback;
}
function hex(v: string, fallback: string): string {
  return /^#[0-9a-fA-F]{6}$/.test(v) ? v.toUpperCase() : fallback;
}

async function storeUpload(form: FormData, field: string): Promise<string | null | { error: string }> {
  const f = form.get(field);
  if (!(f instanceof File) || f.size === 0) return null;
  if (f.size > 25 * 1024 * 1024) return { error: `${f.name} is over 25 MB` };
  if (!/^image\/(jpeg|png|webp|avif|gif|heic|heif)$/.test(f.type)) return { error: `${f.name} isn't a supported image` };
  const res = await processAndStoreImage(Buffer.from(await f.arrayBuffer()), newImageKey());
  return res.key;
}

/* ── Brands ─────────────────────────────────────────────────────────── */
export async function saveBrand(_prev: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = str(form, "id");
  const name = str(form, "name");
  if (!name) return { error: "Name is required" };
  const upload = await storeUpload(form, "image");
  if (upload && typeof upload === "object") return upload;
  const data = {
    name,
    slug: slugify(str(form, "slug") || name),
    kind: str(form, "kind") === "wine" ? "wine" : "pisco",
    tagline: str(form, "tagline"),
    story: str(form, "story"),
    region: str(form, "region"),
    tint: hex(str(form, "tint"), "#EDE3D4"),
    labelColor: hex(str(form, "labelColor"), "#6B4E2E"),
    sort: num(form, "sort"),
    published: bool(form, "published"),
    ...(upload ? { imageKey: upload } : bool(form, "removeImage") ? { imageKey: "" } : {}),
  };
  try {
    if (id) await db.brand.update({ where: { id }, data });
    else await db.brand.create({ data });
  } catch {
    return { error: "That slug is already in use" };
  }
  revalidatePath("/", "layout");
  return { ok: `Saved “${name}”` };
}

export async function deleteBrand(id: string): Promise<ActionState> {
  await requireAdmin();
  const count = await db.product.count({ where: { brandId: id } });
  if (count > 0) return { error: `Move or delete its ${count} product(s) first` };
  await db.brand.delete({ where: { id } });
  revalidatePath("/", "layout");
  return { ok: "Brand deleted" };
}

/* ── Products ───────────────────────────────────────────────────────── */
export async function saveProduct(_prev: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = str(form, "id");
  const title = str(form, "title");
  if (!title) return { error: "Title is required" };
  const brandId = str(form, "brandId");
  if (!brandId) return { error: "Pick a brand" };
  const price = parseMoney(str(form, "price"));
  if (price == null || price === 0) return { error: "Enter a price, e.g. 28,99" };
  const compareRaw = str(form, "compareAt");
  const compareAt = compareRaw ? parseMoney(compareRaw) : null;
  if (compareRaw && compareAt == null) return { error: "Old price must look like 32,99" };
  const stockRaw = str(form, "stock");
  const stock = stockRaw === "" ? null : Math.max(0, Math.floor(Number(stockRaw)));
  if (stock != null && !Number.isFinite(stock)) return { error: "Stock must be a number, or empty for not tracked" };
  const volRaw = str(form, "volumeMl");

  const data = {
    title,
    slug: slugify(str(form, "slug") || title),
    brandId,
    kind: str(form, "kind") === "wine" ? "wine" : "pisco",
    sku: str(form, "sku"),
    shortDescription: str(form, "shortDescription"),
    description: str(form, "description"),
    tastingNotes: str(form, "tastingNotes"),
    servingTips: str(form, "servingTips"),
    grape: str(form, "grape"),
    style: str(form, "style"),
    volumeMl: volRaw ? Math.round(Number(volRaw)) || null : null,
    abv: str(form, "abv"),
    region: str(form, "region"),
    badge: str(form, "badge"),
    priceCents: price,
    compareAtCents: compareAt && compareAt > price ? compareAt : null,
    stock,
    published: bool(form, "published"),
    featured: bool(form, "featured"),
    sort: num(form, "sort"),
  };

  let productId = id;
  try {
    if (id) await db.product.update({ where: { id }, data });
    else productId = (await db.product.create({ data })).id;
  } catch {
    return { error: "That slug is already in use — pick another" };
  }
  revalidatePath("/", "layout");
  if (!id) redirect(`/admin/products/${productId}?saved=1`);
  return { ok: `Saved “${title}”` };
}

export async function deleteProduct(id: string): Promise<void> {
  await requireAdmin();
  const images = await db.productImage.findMany({ where: { productId: id } });
  await db.product.delete({ where: { id } });
  await Promise.all(images.map((i) => deleteImageRenditions(i.key)));
  revalidatePath("/", "layout");
  redirect("/admin/products");
}

export async function uploadProductImages(productId: string, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const files = form.getAll("images").filter((f): f is File => f instanceof File && f.size > 0);
  if (!files.length) return { error: "Choose at least one image" };
  const last = await db.productImage.findFirst({ where: { productId }, orderBy: { sort: "desc" } });
  let sort = (last?.sort ?? -1) + 1;
  const product = await db.product.findUnique({ where: { id: productId } });
  for (const f of files) {
    if (f.size > 25 * 1024 * 1024) return { error: `${f.name} is over 25 MB` };
    if (!/^image\/(jpeg|png|webp|avif|gif|heic|heif)$/.test(f.type)) return { error: `${f.name} isn't a supported image` };
    try {
      const res = await processAndStoreImage(Buffer.from(await f.arrayBuffer()), newImageKey());
      await db.productImage.create({ data: { productId, key: res.key, width: res.width, height: res.height, alt: product?.title ?? "", sort: sort++ } });
    } catch (e) {
      return { error: `Could not process ${f.name}: ${e instanceof Error ? e.message : e}` };
    }
  }
  revalidatePath("/", "layout");
  return { ok: `${files.length} image${files.length > 1 ? "s" : ""} added` };
}

export async function updateImage(imageId: string, form: FormData): Promise<ActionState> {
  await requireAdmin();
  await db.productImage.update({ where: { id: imageId }, data: { alt: str(form, "alt"), sort: num(form, "sort") } });
  revalidatePath("/", "layout");
  return { ok: "Image updated" };
}

export async function deleteImage(imageId: string): Promise<ActionState> {
  await requireAdmin();
  const img = await db.productImage.findUnique({ where: { id: imageId } });
  if (!img) return { error: "Image not found" };
  await db.productImage.delete({ where: { id: imageId } });
  await deleteImageRenditions(img.key);
  revalidatePath("/", "layout");
  return { ok: "Image removed" };
}

export async function toggleProduct(id: string, field: "published" | "featured", value: boolean): Promise<void> {
  await requireAdmin();
  await db.product.update({ where: { id }, data: { [field]: value } });
  revalidatePath("/", "layout");
}

/* ── Recipes ────────────────────────────────────────────────────────── */
export async function saveRecipe(_prev: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = str(form, "id");
  const name = str(form, "name");
  if (!name) return { error: "Name is required" };
  const data = {
    name,
    slug: slugify(str(form, "slug") || name),
    minutes: Math.max(1, num(form, "minutes", 3)),
    tint: hex(str(form, "tint"), "#F3E7C9"),
    glass: ["coupe", "highball", "tumbler"].includes(str(form, "glass")) ? str(form, "glass") : "coupe",
    intro: str(form, "intro"),
    summary: str(form, "summary"),
    ingredients: str(form, "ingredients"),
    steps: str(form, "steps"),
    sort: num(form, "sort"),
    featured: bool(form, "featured"),
    published: bool(form, "published"),
  };
  try {
    if (id) await db.recipe.update({ where: { id }, data });
    else await db.recipe.create({ data });
  } catch {
    return { error: "That slug is already in use" };
  }
  revalidatePath("/", "layout");
  return { ok: `Saved “${name}”` };
}

export async function deleteRecipe(id: string): Promise<ActionState> {
  await requireAdmin();
  await db.recipe.delete({ where: { id } });
  revalidatePath("/", "layout");
  return { ok: "Recipe deleted" };
}

/* ── News posts ─────────────────────────────────────────────────────── */
export async function savePost(_prev: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = str(form, "id");
  const title = str(form, "title");
  if (!title) return { error: "Title is required" };
  const upload = await storeUpload(form, "image");
  if (upload && typeof upload === "object") return upload;
  const date = str(form, "publishedAt");
  const data = {
    title,
    slug: slugify(str(form, "slug") || title),
    excerpt: str(form, "excerpt"),
    body: str(form, "body"),
    publishedAt: date ? new Date(`${date}T12:00:00`) : new Date(),
    published: bool(form, "published"),
    ...(upload ? { imageKey: upload } : {}),
  };
  try {
    if (id) await db.post.update({ where: { id }, data });
    else await db.post.create({ data });
  } catch {
    return { error: "That slug is already in use" };
  }
  revalidatePath("/", "layout");
  return { ok: `Saved “${title}”` };
}

export async function deletePost(id: string): Promise<ActionState> {
  await requireAdmin();
  await db.post.delete({ where: { id } });
  revalidatePath("/", "layout");
  return { ok: "Post deleted" };
}

/* ── Inquiries ──────────────────────────────────────────────────────── */
export async function toggleInquiry(id: string, handled: boolean): Promise<void> {
  await requireAdmin();
  await db.inquiry.update({ where: { id }, data: { handled } });
  revalidatePath("/admin", "layout");
}
