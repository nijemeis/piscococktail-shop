"use client";

import Link from "next/link";
import { useCart, type CartLine } from "./CartProvider";
import { money } from "@/lib/money";
import { imgSrc } from "@/lib/image-urls";
import { Icon } from "@/components/Icons";
import { Bottle } from "@/components/Bottle";

export function LineImage({ l, size = "cart" }: { l: CartLine; size?: "cart" | "mini" }) {
  if (l.imageKey) return <img src={imgSrc(l.imageKey, 400)} alt="" />;
  return size === "mini" ? <span className="ph" /> : <Bottle kind={l.kind} label={l.labelColor} width={34} height={100} />;
}

export function CartView({ zone }: { zone: { name: string; rateCents: number; freeFromCents: number | null } | null }) {
  const { lines, subtotalCents, setQty, remove, hydrated } = useCart();
  if (!hydrated) return <div style={{ minHeight: 300 }} />;
  if (!lines.length) {
    return (
      <div className="empty box" style={{ marginBottom: 88 }}>
        <Icon name="cart" size={40} />
        <h2 className="h-card">Je mandje is nog leeg</h2>
        <p className="muted">Begin met een klassieke Quebranta voor je eerste Pisco Sour.</p>
        <Link href="/shop" className="btn cta">Naar de shop</Link>
      </div>
    );
  }
  const free = zone?.freeFromCents != null && subtotalCents >= zone.freeFromCents;
  const shipping = zone ? (free ? 0 : zone.rateCents) : 0;
  const toFree = zone?.freeFromCents != null ? zone.freeFromCents - subtotalCents : 0;
  return (
    <div className="cart-layout">
      <div className="cart-lines">
        {lines.map((l) => (
          <div key={l.productId} className="cart-line">
            <div className="cart-line-img"><LineImage l={l} /></div>
            <div style={{ minWidth: 0 }}>
              <div className="pc-brand">{l.brand}</div>
              <Link href={`/product/${l.slug}`}>{l.title}</Link>
              <div className="muted" style={{ fontSize: 15 }}>{money(l.unitCents)} per fles</div>
            </div>
            <div className="cart-line-end">
              <div className="qty">
                <button type="button" aria-label={`Eén ${l.title} minder`} onClick={() => setQty(l.productId, l.qty - 1)}><Icon name="minus" size={16} /></button>
                <span aria-live="polite">{l.qty}</span>
                <button type="button" aria-label={`Eén ${l.title} meer`} onClick={() => setQty(l.productId, l.qty + 1)}><Icon name="plus" size={16} /></button>
              </div>
              <strong>{money(l.unitCents * l.qty)}</strong>
              <button type="button" className="link-btn" onClick={() => remove(l.productId)}>Verwijderen</button>
            </div>
          </div>
        ))}
        <Link href="/shop" className="link-strong" style={{ marginTop: 8 }}>← Verder winkelen</Link>
      </div>
      <aside className="summary" aria-label="Overzicht">
        <h2>Overzicht</h2>
        <div className="sum-row"><span>Subtotaal</span><span>{money(subtotalCents)}</span></div>
        {zone && <div className="sum-row"><span>Verzending ({zone.name})</span><span>{shipping ? money(shipping) : "gratis"}</span></div>}
        {zone?.freeFromCents != null && toFree > 0 && <p className="notice notice-info" style={{ fontSize: 14.5 }}>Nog {money(toFree)} tot gratis verzending.</p>}
        <div className="sum-row total"><span>Totaal</span><span>{money(subtotalCents + shipping)}</span></div>
        <p className="sum-note">Incl. btw en accijns. Afhalen in Leusden of verzenden naar een ander land kies je bij het afrekenen.</p>
        <Link href="/afrekenen" className="btn cta btn-block">Afrekenen <Icon name="arrow" size={18} /></Link>
        <p className="sum-note" style={{ display: "flex", gap: 8, alignItems: "center" }}><Icon name="payment" size={18} />Betalen met iDEAL, Bancontact of creditcard</p>
      </aside>
    </div>
  );
}
