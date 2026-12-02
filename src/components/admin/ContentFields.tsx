/** Small field helpers for the content forms (names follow saveContentForm's s:/b:/n:/l:/f:/r: convention). */
import { imgSrc } from "@/lib/image-urls";
export function Text({ name, label, value, rows, help }: { name: string; label: string; value: string; rows?: number; help?: string }) {
  return (
    <label className="field"><span>{label}</span>
      {rows ? <textarea className="textarea input-sm" name={`s:${name}`} rows={rows} defaultValue={value} /> : <input className="input input-sm" name={`s:${name}`} defaultValue={value} />}
      {help && <span className="help">{help}</span>}
    </label>
  );
}
export function List({ name, label, value, rows = 4 }: { name: string; label: string; value: string[]; rows?: number }) {
  return <label className="field"><span>{label}</span><textarea className="textarea input-sm" name={`l:${name}`} rows={rows} defaultValue={value.join("\n")} /></label>;
}
export function Bool({ name, label, checked }: { name: string; label: string; checked: boolean }) {
  return (
    <label className="check-row">
      <input type="hidden" name={`b:${name}`} value="false" />
      <input type="checkbox" name={`b:${name}`} defaultChecked={checked} />
      <span>{label}</span>
    </label>
  );
}
export function Num({ name, label, value }: { name: string; label: string; value: number }) {
  return <label className="field"><span>{label}</span><input className="input input-sm" name={`n:${name}`} inputMode="decimal" defaultValue={value} /></label>;
}
export function ImageField({ name, label, value, help }: { name: string; label: string; value: string; help?: string }) {
  return (
    <div className="field">
      <span>{label}</span>
      <div style={{ display: "flex", gap: 14, alignItems: "flex-start", flexWrap: "wrap" }}>
        {value
          ? <img src={imgSrc(value, 400)} alt="" style={{ width: 160, height: 110, objectFit: "cover", borderRadius: 10, border: "1px solid var(--line, #ddd)" }} />
          : <span className="help" style={{ width: 160, height: 110, display: "grid", placeItems: "center", textAlign: "center", borderRadius: 10, border: "1px dashed var(--line, #ccc)" }}>No photo: the drawing is shown</span>}
        <div style={{ display: "grid", gap: 8 }}>
          <input type="file" name={`f:${name}`} accept="image/jpeg,image/png,image/webp,image/avif,image/heic" />
          {value && <label className="check-row"><input type="checkbox" name={`r:${name}`} /><span>Remove photo (show the drawing again)</span></label>}
          {help && <span className="help">{help}</span>}
        </div>
      </div>
    </div>
  );
}
