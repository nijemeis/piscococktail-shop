"use client";

import { useEffect } from "react";
import { useCart } from "./CartProvider";

/** Empties the cart once a paid order page is shown. */
export function ClearCart() {
  const { clear, hydrated } = useCart();
  useEffect(() => { if (hydrated) clear(); }, [hydrated, clear]);
  return null;
}
