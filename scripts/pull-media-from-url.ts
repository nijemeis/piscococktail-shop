/**
 * One-off migration without bucket credentials: fetch every product-image
 * rendition from a running copy of the shop (which serves them at /media/…)
 * into the local storage directory. Used to move photos from the DigitalOcean
 * deployment into the Coolify volume.
 *
 *   MEDIA_SOURCE_URL=https://piscococktail.nl STORAGE_DIR=/app/storage npx tsx scripts/pull-media-from-url.ts
 *
 * Idempotent: files already present with a non-zero size are skipped.
 */
import { promises as fs } from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import { IMAGE_SIZES } from "../src/lib/image-urls";

const source = (process.env.MEDIA_SOURCE_URL || "").replace(/\/$/, "");
if (!source) { console.error("MEDIA_SOURCE_URL is not set"); process.exit(1); }
const storageDir = path.resolve(process.env.STORAGE_DIR || "./storage");
const db = new PrismaClient();

async function main() {
  const images = await db.productImage.findMany({ select: { key: true } });
  const lines = await db.orderLine.findMany({ where: { imageKey: { not: "" } }, select: { imageKey: true } });
  const keys = [...new Set([...images.map((i) => i.key), ...lines.map((l) => l.imageKey)])];
  let copied = 0, skipped = 0, failed = 0;
  for (const key of keys) {
    for (const size of IMAGE_SIZES) {
      const name = `${key}-${size}.webp`;
      const dest = path.join(storageDir, "media", name);
      try { if ((await fs.stat(dest)).size > 0) { skipped++; continue; } } catch {}
      const res = await fetch(`${source}/media/${name}`);
      if (!res.ok) { failed++; console.warn(`  ${name}: HTTP ${res.status}`); continue; }
      await fs.mkdir(path.dirname(dest), { recursive: true });
      await fs.writeFile(dest, Buffer.from(await res.arrayBuffer()));
      copied++;
    }
  }
  console.log(`Done: ${keys.length} images, ${copied} files copied, ${skipped} already present, ${failed} failed → ${storageDir}`);
  if (failed) process.exit(2);
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => db.$disconnect());
