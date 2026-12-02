import type { Brand, Product } from "@prisma/client";
import { centsToInput } from "@/lib/money";
import { saveProduct } from "@/app/admin/actions/catalog";
import { ActionForm } from "./ActionForm";
import { SubmitButton } from "./SubmitButton";

const BADGES = ["", "Topper", "Nieuw", "Limited"];

export function ProductForm({ product, brands }: { product: Product | null; brands: Brand[] }) {
  const p = product;
  const t = (name: keyof Product, label: string, placeholder = "") => (
    <label className="field"><span>{label}</span><input className="input" name={name} defaultValue={(p?.[name] as string | null) ?? ""} placeholder={placeholder} /></label>
  );
  const area = (name: keyof Product, label: string, rows: number, placeholder = "") => (
    <label className="field"><span>{label}</span><textarea className="textarea" name={name} rows={rows} defaultValue={(p?.[name] as string | null) ?? ""} placeholder={placeholder} /></label>
  );
  return (
    <ActionForm action={saveProduct} className="form-grid">
      {p && <input type="hidden" name="id" value={p.id} />}
      <div className="panel">
        <h2>Listing</h2>
        <div className="form-grid">
          <div className="form-2">
            <label className="field"><span>Title</span><input className="input" name="title" defaultValue={p?.title ?? ""} required placeholder="Quebranta Clásico 700 ml" /></label>
            {t("slug", "URL slug", "auto from title")}
          </div>
          <div className="form-3">
            <label className="field"><span>Brand</span>
              <select className="select" name="brandId" defaultValue={p?.brandId ?? brands[0]?.id ?? ""} required>
                {brands.map((b) => <option key={b.id} value={b.id}>{b.name}{b.published ? "" : " (hidden)"}</option>)}
              </select>
            </label>
            <label className="field"><span>Kind</span>
              <select className="select" name="kind" defaultValue={p?.kind ?? "pisco"}><option value="pisco">Pisco</option><option value="wine">Wijn</option></select>
            </label>
            <label className="field"><span>Badge</span>
              <select className="select" name="badge" defaultValue={p?.badge ?? ""}>{BADGES.map((b) => <option key={b} value={b}>{b || "— none —"}</option>)}</select>
            </label>
          </div>
          {area("shortDescription", "Short description (under the title)", 2, "Een zuivere pisco van de Quebranta-druif, de klassieke basis voor een Pisco Sour.")}
          {area("description", "Description (tab ‘Beschrijving’; blank line = new paragraph)", 6)}
          {area("tastingNotes", "Tasting notes (tab ‘Proefnotities’)", 4, "Kleur – …\nGeur – …\nSmaak – …")}
          {area("servingTips", "Serving tips (tab ‘Serveertips’; empty = default text for pisco)", 3)}
        </div>
      </div>

      <div className="panel">
        <h2>Price &amp; stock</h2>
        <div className="form-3">
          <label className="field"><span>Price € (incl. VAT &amp; excise)</span><input className="input" name="price" inputMode="decimal" defaultValue={p ? centsToInput(p.priceCents) : ""} required placeholder="28,99" /></label>
          <label className="field"><span>Old price € (shows ‘Aanbieding’)</span><input className="input" name="compareAt" inputMode="decimal" defaultValue={p?.compareAtCents != null ? centsToInput(p.compareAtCents) : ""} placeholder="empty = no sale" /></label>
          <label className="field"><span>Stock (empty = not tracked)</span><input className="input" name="stock" type="number" min={0} defaultValue={p?.stock ?? ""} /></label>
          {t("sku", "SKU")}
          <label className="field"><span>Sort order</span><input className="input" name="sort" type="number" defaultValue={p?.sort ?? 0} /></label>
        </div>
        <div className="actions" style={{ gap: 18, marginTop: 14 }}>
          <label className="check-row"><input type="checkbox" name="published" defaultChecked={p?.published ?? true} /><span>Published (visible in the shop)</span></label>
          <label className="check-row"><input type="checkbox" name="featured" defaultChecked={p?.featured ?? false} /><span>Topper (shown first on the home page)</span></label>
        </div>
      </div>

      <div className="panel">
        <h2>Details (chips under the title)</h2>
        <div className="form-3">
          {t("grape", "Grape", "Quebranta")}
          {t("style", "Style", "Puro / Acholado / Mosto Verde")}
          <label className="field"><span>Volume (ml)</span><input className="input" name="volumeMl" type="number" defaultValue={p?.volumeMl ?? ""} placeholder="700" /></label>
          {t("abv", "Alcohol", "42%")}
          {t("region", "Region", "Ica")}
        </div>
      </div>

      <div className="actions"><SubmitButton className="btn btn-primary">{p ? "Save product" : "Create product"}</SubmitButton></div>
    </ActionForm>
  );
}
