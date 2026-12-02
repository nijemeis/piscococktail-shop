import { db } from "@/lib/db";
import { centsToInput } from "@/lib/money";
import { deleteZone, saveZone } from "@/app/admin/actions/settings";
import { ActionForm } from "@/components/admin/ActionForm";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { ActionButton } from "@/components/admin/ActionButton";
import type { ShippingZone } from "@prisma/client";

function ZoneFields({ z }: { z?: ShippingZone }) {
  return (
    <>
      {z && <input type="hidden" name="id" value={z.id} />}
      <div className="form-3">
        <label className="field"><span>Key</span><input className="input input-sm" name="key" defaultValue={z?.key ?? ""} required placeholder="BE" /></label>
        <label className="field"><span>Name shown to customers</span><input className="input input-sm" name="name" defaultValue={z?.name ?? ""} required placeholder="België" /></label>
        <label className="field"><span>Countries (ISO codes)</span><input className="input input-sm" name="countries" defaultValue={z?.countries ?? ""} required placeholder="BE" /></label>
        <label className="field"><span>Rate €</span><input className="input input-sm" name="rate" inputMode="decimal" defaultValue={z ? centsToInput(z.rateCents) : ""} required placeholder="9,95" /></label>
        <label className="field"><span>Free from € (empty = never)</span><input className="input input-sm" name="freeFrom" inputMode="decimal" defaultValue={z?.freeFromCents != null ? centsToInput(z.freeFromCents) : ""} placeholder="100,00" /></label>
        <label className="field"><span>Transit time</span><input className="input input-sm" name="transit" defaultValue={z?.transit ?? ""} placeholder="2–3 werkdagen" /></label>
        <label className="field"><span>Sort</span><input className="input input-sm" name="sort" type="number" defaultValue={z?.sort ?? 0} /></label>
      </div>
      <div className="actions">
        <label className="check-row"><input type="checkbox" name="active" defaultChecked={z?.active ?? true} /><span>Active</span></label>
        <SubmitButton className="btn btn-dark btn-xs">{z ? "Save zone" : "Add zone"}</SubmitButton>
        {z && <ActionButton action={deleteZone.bind(null, z.id)} confirmText={`Delete zone ${z.name}?`} className="link-underline">delete</ActionButton>}
      </div>
    </>
  );
}

export default async function ShippingPage() {
  const zones = await db.shippingZone.findMany({ orderBy: { sort: "asc" } });
  return (
    <>
      <div className="admin-head"><h1>Shipping</h1></div>
      <p className="help" style={{ marginBottom: 16 }}>One rate per parcel. Customers can only pick countries listed in an active zone: selling alcohol abroad means paying excise in that country, so only add a country once that is arranged. Collect-in-Leusden is switched on under Pages &amp; company.</p>
      {zones.map((z) => <ActionForm key={z.id} action={saveZone} className="panel form-grid"><strong>{z.name} <span className="help">({z.key})</span></strong><ZoneFields z={z} /></ActionForm>)}
      <ActionForm action={saveZone} className="panel form-grid" style={{ background: "var(--sand)" }}><h2>Add a zone</h2><ZoneFields /></ActionForm>
    </>
  );
}
