/** Small field helpers for the content forms (names follow saveContentForm's s:/b:/n:/l: convention). */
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
