"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { getProduct, type GameId } from "./products";

/** One line = one specific product with its chosen box number(s). Numbered boxes are unique, so there is no quantity. */
export type Line = { id: string; slug: string; numbers: Partial<Record<GameId, number>> };

type Cart = {
  lines: Line[];
  ready: boolean;
  count: number;
  subtotal: number;
  /** Box numbers already in this cart, per game, so they can't be picked twice. */
  inCart: Record<GameId, number[]>;
  add: (slug: string, numbers: Partial<Record<GameId, number>>) => void;
  /** Adds several copies at once and announces them (drives the "Added to cart" panel). */
  addCopies: (slug: string, copies: Partial<Record<GameId, number>>[]) => void;
  /** The most recent add, for the "Added to cart" panel. `key` changes on every add. */
  lastAdded: { key: number; slug: string; copies: Partial<Record<GameId, number>>[] } | null;
  dismissAdded: () => void;
  remove: (id: string) => void;
  clear: () => void;
  /** True when the buyer will collect the boxes at TTOX instead of having them delivered. */
  pickup: boolean;
  setPickup: (v: boolean) => void;
};

const KEY = "noisy-moves-cart-v2";
const PICKUP_KEY = "noisy-moves-pickup-v1";
const CartContext = createContext<Cart | null>(null);

const lineId = (slug: string, numbers: Partial<Record<GameId, number>>) =>
  [slug, numbers.blurt ?? "", numbers.blue ?? ""].join(":");

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<Line[]>([]);
  const [ready, setReady] = useState(false);
  const [lastAdded, setLastAdded] = useState<Cart["lastAdded"]>(null);
  const [pickup, setPickupState] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? "[]") as Line[];
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reading the saved cart once on load
      setLines(saved.filter((l) => getProduct(l.slug)));
      setPickupState(localStorage.getItem(PICKUP_KEY) === "1");
    } catch {
      /* a broken saved cart just starts empty */
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(KEY, JSON.stringify(lines));
  }, [lines, ready]);

  const add = useCallback((slug: string, numbers: Partial<Record<GameId, number>>) => {
    setLines((cur) => {
      const id = lineId(slug, numbers);
      return cur.some((l) => l.id === id) ? cur : [...cur, { id, slug, numbers }];
    });
  }, []);

  const addCopies = useCallback((slug: string, copies: Partial<Record<GameId, number>>[]) => {
    copies.forEach((c) => add(slug, c));
    setLastAdded({ key: Date.now(), slug, copies });
  }, [add]);

  const dismissAdded = useCallback(() => setLastAdded(null), []);
  const setPickup = useCallback((v: boolean) => {
    setPickupState(v);
    try { localStorage.setItem(PICKUP_KEY, v ? "1" : "0"); } catch { /* private mode: keep it for this visit */ }
  }, []);

  const value = useMemo<Cart>(() => {
    const inCart: Record<GameId, number[]> = { blurt: [], blue: [] };
    lines.forEach((l) => {
      if (l.numbers.blurt) inCart.blurt.push(l.numbers.blurt);
      if (l.numbers.blue) inCart.blue.push(l.numbers.blue);
    });
    return {
      lines,
      ready,
      inCart,
      count: lines.length,
      subtotal: lines.reduce((n, l) => n + (getProduct(l.slug)?.price ?? 0), 0),
      add,
      addCopies,
      lastAdded,
      dismissAdded,
      remove: (id) => setLines((cur) => cur.filter((l) => l.id !== id)),
      clear: () => setLines([]),
      pickup,
      setPickup,
    };
  }, [lines, ready, add, addCopies, lastAdded, dismissAdded, pickup, setPickup]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const cart = useContext(CartContext);
  if (!cart) throw new Error("useCart must be used inside CartProvider");
  return cart;
}
