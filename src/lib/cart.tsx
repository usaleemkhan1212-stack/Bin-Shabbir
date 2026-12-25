"use client";

/**
 * The cart.
 *
 * Kept in the browser (localStorage), as a list of fragrance handles and
 * quantities. Prices are never stored with a line: they are read from
 * `src/data/prices.ts` every time, so a cart saved last week shows today's
 * price, and the server recomputes every total again when an order is placed.
 */

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import { priceLines, sanitizeLines, totalsOf, type CartLine, type PricedLine } from "~/lib/cart-lines";

export { MAX_QUANTITY, type CartLine, type PricedLine } from "~/lib/cart-lines";

const STORAGE_KEY = "binshabbir.cart.v1";

type CartContextValue = {
  lines: PricedLine[];
  totalQuantity: number;
  subtotal: number;
  delivery: number;
  /** Subtotal plus delivery: what is collected in cash. */
  total: number;
  /** False until the saved cart has been read, so counts do not flash 0. */
  ready: boolean;
  add: (handle: string, quantity?: number) => void;
  setQuantity: (handle: string, quantity: number) => void;
  remove: (handle: string) => void;
  clear: () => void;
  drawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      setLines(sanitizeLines(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]")));
    } catch {
      setLines([]);
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  }, [lines, ready]);

  // Another tab changed the cart: follow it.
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY) return;
      try {
        setLines(sanitizeLines(JSON.parse(event.newValue ?? "[]")));
      } catch {
        /* ignore a malformed write */
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const add = useCallback((handle: string, quantity = 1) => {
    setLines((current) => sanitizeLines([...current, { handle, quantity }]));
  }, []);

  const setQuantity = useCallback((handle: string, quantity: number) => {
    setLines((current) =>
      sanitizeLines(current.map((line) => (line.handle === handle ? { handle, quantity } : line))),
    );
  }, []);

  const remove = useCallback((handle: string) => {
    setLines((current) => current.filter((line) => line.handle !== handle));
  }, []);

  const clear = useCallback(() => setLines([]), []);
  const openDrawer = useCallback(() => setDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  const value = useMemo<CartContextValue>(() => {
    const priced = priceLines(lines);
    return {
      lines: priced,
      totalQuantity: priced.reduce((sum, line) => sum + line.quantity, 0),
      ...totalsOf(priced),
      ready,
      add,
      setQuantity,
      remove,
      clear,
      drawerOpen,
      openDrawer,
      closeDrawer,
    };
  }, [lines, ready, add, setQuantity, remove, clear, drawerOpen, openDrawer, closeDrawer]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const value = useContext(CartContext);
  if (!value) throw new Error("useCart must be used inside <CartProvider>");
  return value;
}
