"use client";

import { useState } from "react";
import { Icon } from "@/components/Icons";
import { useCart, type CartLine } from "@/components/cart/CartProvider";

type Item = Omit<CartLine, "qty">;

/** Full-width "In mandje" button used on product cards. */
export function AddToCartButton({ item }: { item: Item }) {
  const { add } = useCart();
  return (
    <button type="button" className="btn btn-md cta pc-add" onClick={() => add(item)} aria-label={`${item.title} in mandje`}>
      <Icon name="plus" size={18} /><span className="lbl">In mandje</span>
    </button>
  );
}

/** Round "+" button used on compact cards. */
export function AddRoundButton({ item }: { item: Item }) {
  const { add } = useCart();
  return (
    <button type="button" className="round-add cta-round" onClick={() => add(item)} aria-label={`${item.title} in mandje`}>
      <Icon name="plus" size={20} />
    </button>
  );
}

/** Quantity stepper + add button on the product page. */
export function BuyRow({ item, max }: { item: Item; max: number }) {
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  return (
    <div className="buy-row">
      <div className="qty">
        <button type="button" aria-label="Minder" onClick={() => setQty((q) => Math.max(1, q - 1))}><Icon name="minus" size={18} /></button>
        <span aria-live="polite" aria-label={`Aantal ${qty}`}>{qty}</span>
        <button type="button" aria-label="Meer" onClick={() => setQty((q) => Math.min(max, q + 1))}><Icon name="plus" size={18} /></button>
      </div>
      <button type="button" className="btn cta" onClick={() => { add(item, qty); setQty(1); }}>
        <Icon name="cart" size={20} />In mandje
      </button>
    </div>
  );
}
