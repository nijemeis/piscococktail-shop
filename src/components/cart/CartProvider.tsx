"use client";

import Link from "next/link";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "@/components/Icons";

export type CartLine = {
  productId: string;
  slug: string;
  title: string;
  brand: string;
  kind: "pisco" | "wine";
  labelColor: string;
  imageKey: string;
  unitCents: number;
  qty: number;
};

type CartApi = {
  lines: CartLine[];
  count: number;
  subtotalCents: number;
  hydrated: boolean;
  add: (line: Omit<CartLine, "qty">, qty?: number) => void;
  setQty: (productId: string, qty: number) => void;
  remove: (productId: string) => void;
  clear: () => void;
};

const CartContext = createContext<CartApi | null>(null);
const STORAGE_KEY = "piscococktail.cart.v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [message, setMessage] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as unknown;
        if (Array.isArray(parsed)) setLines(parsed.filter((l) => l && typeof l.productId === "string" && Number.isInteger(l.qty) && l.qty > 0));
      }
    } catch {}
    setHydrated(true);
    // Keep tabs in sync.
    const onStorage = (e: StorageEvent) => {
      if (e.key !== STORAGE_KEY) return;
      try { setLines(e.newValue ? JSON.parse(e.newValue) : []); } catch {}
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(lines)); } catch {}
  }, [lines, hydrated]);

  const toast = useCallback((msg: string) => {
    setMessage(msg);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setMessage(""), 3200);
  }, []);

  const api = useMemo<CartApi>(() => ({
    lines,
    hydrated,
    count: lines.reduce((s, l) => s + l.qty, 0),
    subtotalCents: lines.reduce((s, l) => s + l.unitCents * l.qty, 0),
    add: (line, qty = 1) => {
      setLines((cur) => {
        const hit = cur.find((l) => l.productId === line.productId);
        return hit ? cur.map((l) => (l.productId === line.productId ? { ...l, ...line, qty: Math.min(99, l.qty + qty) } : l)) : [...cur, { ...line, qty }];
      });
      toast(`${line.title} zit in je mandje`);
    },
    setQty: (productId, qty) => setLines((cur) => cur.map((l) => (l.productId === productId ? { ...l, qty: Math.max(0, Math.min(99, qty)) } : l)).filter((l) => l.qty > 0)),
    remove: (productId) => setLines((cur) => cur.filter((l) => l.productId !== productId)),
    clear: () => setLines((cur) => (cur.length ? [] : cur)), // no-op when empty, so effects calling it settle
  }), [lines, hydrated, toast]);

  return (
    <CartContext.Provider value={api}>
      {children}
      {message && (
        <div className="toast" role="status" aria-live="polite">
          <Icon name="check" size={18} />
          <span>{message}</span>
          <Link href="/mandje">Naar mandje</Link>
        </div>
      )}
    </CartContext.Provider>
  );
}

export function useCart(): CartApi {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
