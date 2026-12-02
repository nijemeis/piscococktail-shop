import "server-only";
import { processAndStoreImage, newImageKey } from "@/lib/images";

/** Stores an uploaded image as WebP renditions. Null when the field is empty, { error } when it isn't a usable image. */
export async function storeUpload(form: FormData, field: string): Promise<string | null | { error: string }> {
  const f = form.get(field);
  if (!(f instanceof File) || f.size === 0) return null;
  if (f.size > 25 * 1024 * 1024) return { error: `${f.name} is over 25 MB` };
  if (!/^image\/(jpeg|png|webp|avif|gif|heic|heif)$/.test(f.type)) return { error: `${f.name} isn't a supported image` };
  const res = await processAndStoreImage(Buffer.from(await f.arrayBuffer()), newImageKey());
  return res.key;
}
