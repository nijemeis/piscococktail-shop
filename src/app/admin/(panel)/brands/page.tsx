import { db } from "@/lib/db";
import { imgSrc } from "@/lib/image-urls";
import { deleteBrand, saveBrand } from "@/app/admin/actions/catalog";
import { ActionForm } from "@/components/admin/ActionForm";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { ActionButton } from "@/components/admin/ActionButton";
import type { Brand } from "@prisma/client";

function BrandFields({ b }: { b?: Brand & { _count?: { products: number } } }) {
  return (
    <>
      {b && <input type="hidden" name="id" value={b.id} />}
      <div className="form-3">
        <label className="field"><span>Name</span><input className="input input-sm" name="name" defaultValue={b?.name ?? ""} required /></label>
        <label className="field"><span>Slug</span><input className="input input-sm" name="slug" defaultValue={b?.slug ?? ""} placeholder="auto" /></label>
        <label className="field"><span>Kind</span><select className="select input-sm" name="kind" defaultValue={b?.kind ?? "pisco"}><option value="pisco">Pisco</option><option value="wine">Wijn</option></select></label>
        <label className="field"><span>Region</span><input className="input input-sm" name="region" defaultValue={b?.region ?? ""} placeholder="Ica" /></label>
        <label className="field"><span>Card colour</span><input className="input input-sm" type="color" name="tint" defaultValue={b?.tint ?? "#EDE3D4"} style={{ height: 40, padding: 4 }} /></label>
        <label className="field"><span>Bottle label colour</span><input className="input input-sm" type="color" name="labelColor" defaultValue={b?.labelColor ?? "#6B4E2E"} style={{ height: 40, padding: 4 }} /></label>
        <label className="field"><span>Sort</span><input className="input input-sm" name="sort" type="number" defaultValue={b?.sort ?? 0} /></label>
      </div>
      <label className="field"><span>Tagline (one line)</span><input className="input input-sm" name="tagline" defaultValue={b?.tagline ?? ""} /></label>
      <label className="field"><span>Story (brand page; blank line = new paragraph)</span><textarea className="textarea input-sm" name="story" rows={5} defaultValue={b?.story ?? ""} /></label>
      <div className="actions">
        {b?.imageKey && <img src={imgSrc(b.imageKey, 400)} alt="" className="thumb" style={{ width: 90, objectFit: "cover" }} />}
        <label className="field"><span>Brand photo (brand page)</span><input type="file" name="image" accept="image/*" className="input input-sm" style={{ width: "auto" }} /></label>
        {b?.imageKey && <label className="check-row"><input type="checkbox" name="removeImage" /><span>Remove photo</span></label>}
      </div>
      <div className="actions">
        <label className="check-row"><input type="checkbox" name="published" defaultChecked={b?.published ?? true} /><span>Published</span></label>
        <SubmitButton className="btn btn-dark btn-xs">{b ? "Save brand" : "Add brand"}</SubmitButton>
        {b && <ActionButton action={deleteBrand.bind(null, b.id)} confirmText={`Delete ${b.name}?`} className="link-underline">delete</ActionButton>}
        {b?._count && <span className="help">{b._count.products} products</span>}
      </div>
    </>
  );
}

export default async function BrandsPage() {
  const brands = await db.brand.findMany({ orderBy: { sort: "asc" }, include: { _count: { select: { products: true } } } });
  return (
    <>
      <div className="admin-head"><h1>Brands</h1></div>
      {brands.map((b) => <ActionForm key={b.id} action={saveBrand} className="panel form-grid" encType="multipart/form-data"><h2>{b.name}</h2><BrandFields b={b} /></ActionForm>)}
      <ActionForm action={saveBrand} className="panel form-grid" encType="multipart/form-data" style={{ background: "var(--sand)" }}><h2>Add a brand</h2><BrandFields /></ActionForm>
    </>
  );
}
