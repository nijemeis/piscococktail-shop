import type { ProductImage } from "@prisma/client";
import { imgSrc } from "@/lib/image-urls";
import { deleteImage, updateImage, uploadProductImages } from "@/app/admin/actions/catalog";
import { ActionForm } from "./ActionForm";
import { SubmitButton } from "./SubmitButton";
import { ActionButton } from "./ActionButton";

export function ImagesPanel({ productId, images }: { productId: string; images: ProductImage[] }) {
  return (
    <div className="panel">
      <h2>Photos</h2>
      <ActionForm action={async (_p, f) => { "use server"; return uploadProductImages(productId, f); }} encType="multipart/form-data" className="form-grid">
        <div className="actions" style={{ alignItems: "center" }}>
          <input type="file" name="images" accept="image/*" multiple className="input input-sm" style={{ width: "auto" }} />
          <SubmitButton className="btn btn-primary btn-xs" pendingText="Uploading & resizing…">Upload</SubmitButton>
        </div>
        <p className="help">JPG, PNG or WebP up to 25 MB each. Every upload is resized to 400 / 900 / 1600 px WebP automatically. First image (lowest order) is the main photo.</p>
      </ActionForm>
      <div className="img-grid" style={{ marginTop: 14 }}>
        {images.map((im) => (
          <div key={im.id} className="img-card">
            <img src={imgSrc(im.key, 400)} alt={im.alt} />
            <ActionForm action={async (_p, f) => { "use server"; return updateImage(im.id, f); }} className="ic-body">
              <input className="input input-sm" name="alt" defaultValue={im.alt} placeholder="Alt text" aria-label="Alt text" />
              <div className="actions" style={{ alignItems: "center" }}>
                <input className="input input-sm" name="sort" type="number" defaultValue={im.sort} style={{ width: 64 }} aria-label="Order" />
                <SubmitButton className="btn btn-xs">Save</SubmitButton>
                <ActionButton action={async () => { "use server"; return deleteImage(im.id); }} confirmText="Remove this photo?" className="link-underline">remove</ActionButton>
              </div>
            </ActionForm>
          </div>
        ))}
      </div>
      {images.length === 0 && <p className="help" style={{ marginTop: 10 }}>No photos yet — the card shows a placeholder until you add one.</p>}
    </div>
  );
}
