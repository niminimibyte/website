"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "../cart-context";
import { gameNames, getProduct, type GameId } from "../products";
import { EDITION_SIZE } from "../stock";
import { useTakenNumbers } from "@/lib/stock";

const all = Array.from({ length: EDITION_SIZE }, (_, i) => i + 1);

/** Pick a numbered launch-edition box for each game in the product, then add it to the cart. */
export default function BoxPicker({ slug }: { slug: string }) {
  const product = getProduct(slug)!;
  const { add, inCart } = useCart();
  const [picked, setPicked] = useState<Partial<Record<GameId, number>>>({});
  const [added, setAdded] = useState<string | null>(null);
  const { taken } = useTakenNumbers(product.boxes);
  const isTaken = (game: GameId, n: number) => taken[game].has(n);
  const done = product.boxes.every((g) => picked[g] && !isTaken(g, picked[g]!));

  return (
    <div className="picker">
      {product.boxes.map((game) => {
        const free = all.filter((n) => !isTaken(game, n) && !inCart[game].includes(n)).length;
        return (
          <fieldset key={game} className={`picker-set picker-${game}`}>
            <legend>
              {product.boxes.length > 1 ? `Your ${gameNames[game]} box` : "Pick your box number"}
              <span className="picker-left">{free} of {EDITION_SIZE} left</span>
            </legend>
            <div className="picker-grid">
              {all.map((n) => {
                const gone = isTaken(game, n);
                const mine = inCart[game].includes(n);
                return (
                  <button
                    key={n}
                    type="button"
                    disabled={gone || mine}
                    aria-pressed={picked[game] === n}
                    aria-label={`Box ${n}${gone ? ", sold" : mine ? ", already in your cart" : ""}`}
                    title={gone ? "Sold" : mine ? "In your cart" : undefined}
                    onClick={() => {
                      setPicked((p) => ({ ...p, [game]: n }));
                      setAdded(null);
                    }}
                  >
                    {n}
                  </button>
                );
              })}
            </div>
          </fieldset>
        );
      })}
      <div className="picker-foot">
        <button
          type="button"
          className="btn"
          disabled={!done}
          onClick={() => {
            add(slug, picked);
            setAdded(product.boxes.map((g) => `No. ${picked[g]}`).join(" and "));
            setPicked({});
          }}
        >
          {done ? `Add ${product.boxes.map((g) => `No. ${picked[g]}`).join(" + ")} to cart` : product.boxes.length > 1 ? "Pick both numbers" : "Pick a number"}
        </button>
        <p className="added" aria-live="polite">
          {added && (
            <>
              {added} is in your cart. <Link href="/cart">View cart</Link>
            </>
          )}
        </p>
      </div>
    </div>
  );
}
