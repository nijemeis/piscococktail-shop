"use client";

import { useState } from "react";
import { blocks } from "@/lib/text";

export function ProductTabs({ tabs }: { tabs: { id: string; label: string; text: string }[] }) {
  const [active, setActive] = useState(tabs[0]?.id);
  if (!tabs.length) return null;
  const cur = tabs.find((t) => t.id === active) ?? tabs[0];
  return (
    <div>
      <div role="tablist" aria-label="Productinformatie" className="tabs">
        {tabs.map((t) => (
          <button
            key={t.id}
            id={`tab-${t.id}`}
            type="button"
            role="tab"
            aria-selected={t.id === cur.id}
            aria-controls="tabpanel"
            tabIndex={t.id === cur.id ? 0 : -1}
            onClick={() => setActive(t.id)}
            onKeyDown={(e) => {
              const idx = tabs.findIndex((x) => x.id === cur.id);
              if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                const next = tabs[(idx + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
                setActive(next.id);
                document.getElementById(`tab-${next.id}`)?.focus();
              }
            }}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div id="tabpanel" role="tabpanel" aria-labelledby={`tab-${cur.id}`} className="tabpanel">
        {blocks(cur.text).map((b, i) => (b.type === "h" ? <strong key={i} style={{ color: "var(--ink)" }}>{b.text}</strong> : <p key={i}>{b.text}</p>))}
      </div>
    </div>
  );
}
