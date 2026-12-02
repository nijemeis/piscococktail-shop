"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

export function SortSelect({ value }: { value: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  return (
    <label className="row" style={{ gap: 8 }}>
      <span className="sr-only">Sorteren</span>
      <select
        className="sort-select"
        value={value}
        onChange={(e) => {
          const p = new URLSearchParams(sp.toString());
          if (e.target.value === "populair") p.delete("sort"); else p.set("sort", e.target.value);
          const s = p.toString();
          router.push(s ? `${pathname}?${s}` : pathname);
        }}
      >
        <option value="populair">Populair</option>
        <option value="prijs-op">Prijs laag–hoog</option>
        <option value="prijs-af">Prijs hoog–laag</option>
        <option value="naam">Naam A–Z</option>
      </select>
    </label>
  );
}
