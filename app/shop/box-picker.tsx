"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type PointerEvent as RPointerEvent } from "react";
import { useCart } from "../cart-context";
import { getProduct, rupees, type GameId } from "../products";
import { BOX_COUNTS } from "../stock";
import { useTakenNumbers } from "@/lib/stock";
import { PICK_EVENT } from "../stamp-number";

type Pick = Partial<Record<GameId, number>>;
const MAX_COPIES = 10;
const short: Record<GameId, string> = { blurt: "BLURT!", blue: "Fifty Shades" };
const pad = (n: number) => String(n).padStart(3, "0");
const randomIndex = (n: number) => Math.floor(Math.random() * n);
const numbersFor = (g: GameId) => Array.from({ length: BOX_COUNTS[g] }, (_, i) => i + 1);

/**
 * Choose how many launch-edition boxes to buy and the number on each one.
 * Every copy gets its own lid with a number you can roll, type or lucky-dip,
 * and a ruler underneath shows the whole run (1 to 100, or 1 to 120 for Fifty Shades) at a glance.
 */
export default function BoxPicker({ slug }: { slug: string }) {
  const product = getProduct(slug)!;
  const games = product.boxes;
  const pair = games.length > 1;
  const { addCopies, inCart } = useCart();
  const { taken, loading } = useTakenNumbers(games);

  const [copies, setCopies] = useState<Pick[]>([{}]);
  const [active, setActive] = useState<{ copy: number; game: GameId }>({ copy: 0, game: games[0] });
  const [match, setMatch] = useState(pair);
  const [added, setAdded] = useState<string | null>(null);
  const [phase, setPhase] = useState<"idle" | "adding" | "added">("idle");

  // Tell the launch-edition stamp on this page which number is picked, so it can show it.
  const picked = copies[active.copy]?.[active.game];
  useEffect(() => {
    window.dispatchEvent(new CustomEvent(PICK_EVENT, { detail: picked ?? null }));
  }, [picked]);

  useEffect(() => {
    if (phase !== "added") return;
    const t = setTimeout(() => setPhase("idle"), 1800);
    return () => clearTimeout(t);
  }, [phase]);

  /** Is `n` free for `game`, ignoring the copy at `except` (so a copy can keep its own number)? */
  const isFree = (game: GameId, n: number, list: Pick[], except = -1) =>
    n >= 1 && n <= BOX_COUNTS[game] && !taken[game].has(n) && !inCart[game].includes(n) &&
    !list.some((c, i) => i !== except && c[game] === n);

  const freeCount = (game: GameId) => numbersFor(game).filter((n) => !taken[game].has(n) && !inCart[game].includes(n)).length;
  const maxCopies = Math.max(0, Math.min(MAX_COPIES, ...games.map(freeCount)));

  /** First free number at or after `from` (wrapping), for every game in this product when matching. */
  const nextFree = (list: Pick[], except: number, from: number, dir: 1 | -1, only?: GameId): Pick | null => {
    const want = only ? [only] : games;
    const size = Math.max(...want.map((g) => BOX_COUNTS[g]));
    for (let k = 0; k < size; k++) {
      const n = ((((from - 1 + dir * k) % size) + size) % size) + 1;
      if (want.every((g) => isFree(g, n, list, except))) return Object.fromEntries(want.map((g) => [g, n]));
    }
    if (!only && pair) {
      // No number is free in both games, so fill each game on its own.
      const out: Pick = {};
      for (const g of games) Object.assign(out, nextFree(list, except, from, dir, g) ?? {});
      return games.every((g) => out[g]) ? out : null;
    }
    return null;
  };

  // Fill empty lids, and move any lid whose number was just sold to someone else.
  useEffect(() => {
    if (loading) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- availability arrives from the server, then lids are filled once
    setCopies((cur) => {
      let changed = false;
      const next = [...cur];
      next.forEach((c, i) => {
        const bad = games.filter((g) => !c[g] || !isFree(g, c[g]!, next, i));
        if (!bad.length) return;
        changed = true;
        const start = Math.max(0, ...next.slice(0, i).flatMap((o) => games.map((g) => o[g] ?? 0))) + 1;
        if (match && pair) next[i] = nextFree(next, i, start, 1) ?? {};
        else bad.forEach((g) => { next[i] = { ...next[i], ...(nextFree(next, i, start, 1, g) ?? {}) }; });
      });
      return changed ? next : cur;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- re-check whenever availability or the copy count changes
  }, [loading, taken.blurt.size, taken.blue.size, inCart.blurt.length, inCart.blue.length, copies.length]);

  const setQty = (q: number) => {
    const n = Math.max(1, Math.min(maxCopies || 1, q));
    setCopies((cur) => (n > cur.length ? [...cur, ...Array.from({ length: n - cur.length }, () => ({}))] : cur.slice(0, n)));
    if (active.copy >= n) setActive({ copy: n - 1, game: active.game });
    setAdded(null);
  };

  /** Put `n` on one lid (both lids of a bundle copy when matching). */
  const choose = (copy: number, game: GameId, n: number) => {
    setCopies((cur) => {
      const targets = match && pair ? games : [game];
      if (!targets.every((g) => isFree(g, n, cur, copy))) {
        if (!isFree(game, n, cur, copy)) return cur;
        return cur.map((c, i) => (i === copy ? { ...c, [game]: n } : c));
      }
      return cur.map((c, i) => (i === copy ? { ...c, ...Object.fromEntries(targets.map((g) => [g, n])) } : c));
    });
    setActive({ copy, game });
    setAdded(null);
  };

  const roll = (copy: number, game: GameId, dir: 1 | -1) => {
    const cur = copies[copy][game] ?? 1;
    const hit = nextFree(copies, copy, cur + dir, dir, match && pair ? undefined : game) ??
      nextFree(copies, copy, cur + dir, dir, game);
    if (hit?.[game]) choose(copy, game, hit[game]!);
  };

  const lucky = (copy: number, game: GameId) => {
    const options = numbersFor(game).filter((n) => (match && pair ? games : [game]).every((g) => isFree(g, n, copies, copy)));
    const pool = options.length ? options : numbersFor(game).filter((n) => isFree(game, n, copies, copy));
    if (pool.length) choose(copy, game, pool[randomIndex(pool.length)]);
  };

  /** Pick the free number under the finger, or the nearest free one to it. */
  const scrub = (e: RPointerEvent<HTMLElement>, game: GameId) => {
    const r = e.currentTarget.getBoundingClientRect();
    const size = BOX_COUNTS[game];
    const at = Math.min(size, Math.max(1, Math.ceil(((e.clientX - r.left) / r.width) * size)));
    for (let d = 0; d < size; d++) {
      for (const n of [at - d, at + d]) {
        if (isFree(game, n, copies, active.copy)) {
          if (copies[active.copy]?.[game] !== n) choose(active.copy, game, n);
          return;
        }
      }
    }
  };

  const ready = !loading && copies.every((c, i) => games.every((g) => c[g] && isFree(g, c[g]!, copies, i)));
  const total = product.price * copies.length;
  const label = (c: Pick) => games.map((g) => `No. ${pad(c[g] ?? 0)}`).join(" + ");

  const chosenBy = useMemo(() => {
    const m: Record<GameId, Map<number, number>> = { blurt: new Map(), blue: new Map() };
    copies.forEach((c, i) => games.forEach((g) => c[g] && m[g].set(c[g]!, i)));
    return m;
  }, [copies, games]);

  if (!loading && maxCopies === 0) {
    return (
      <div className="picker">
        <p className="picker-soldout">Every numbered box of this edition has found a home. Thank you.</p>
      </div>
    );
  }

  return (
    <div className="picker">
      <div className="picker-head">
        <div>
          <p className="picker-title">How many boxes?</p>
          <p className="picker-sub">
            {games.map((g) => `${freeCount(g)} of ${BOX_COUNTS[g]}${pair ? " " + short[g] : ""}`).join(" · ")} left
          </p>
        </div>
        <div className="qty" role="group" aria-label="Number of boxes">
          <button type="button" onClick={() => setQty(copies.length - 1)} disabled={copies.length <= 1} aria-label="One fewer box">&minus;</button>
          <output aria-live="polite">{copies.length}</output>
          <button type="button" onClick={() => setQty(copies.length + 1)} disabled={copies.length >= maxCopies} aria-label="One more box">+</button>
        </div>
      </div>

      {pair && (
        <label className="picker-match">
          <input type="checkbox" checked={match} onChange={(e) => setMatch(e.target.checked)} />
          Same number on both boxes
        </label>
      )}

      <ol className={`lids${copies.length > 1 ? " lids-many" : ""}`}>
        {copies.map((c, i) => (
          <li
            key={i}
            className={`lid-row${copies.length > 1 && active.copy === i ? " lid-row-active" : ""}`}
            onPointerDown={(e) => {
              // Clicking anywhere on a box makes it the one the ruler below edits (a lid sets its own game).
              if (!(e.target as Element).closest(".lid")) setActive((a) => ({ copy: i, game: a.game }));
            }}
          >
            {copies.length > 1 && <span className="lid-index">Box {i + 1}</span>}
            <div className={pair ? "lid-pair" : "lid-one"}>
              {games.map((g) => (
                <Lid
                  key={g}
                  game={g}
                  name={pair ? short[g] : undefined}
                  value={c[g]}
                  loading={loading}
                  active={active.copy === i && active.game === g}
                  onFocus={() => setActive({ copy: i, game: g })}
                  onRoll={(d) => roll(i, g, d)}
                  onLucky={() => lucky(i, g)}
                  onType={(n) => {
                    if (isFree(g, n, copies, i)) { choose(i, g, n); return null; }
                    if (taken[g].has(n)) return `No. ${pad(n)} is unavailable.`;
                    if (inCart[g].includes(n)) return `No. ${pad(n)} is already in your cart.`;
                    if (n >= 1 && n <= BOX_COUNTS[g]) return `No. ${pad(n)} is on another box above.`;
                    return `Pick a number from 1 to ${BOX_COUNTS[g]}.`;
                  }}
                />
              ))}
            </div>
          </li>
        ))}
      </ol>

      {games.map((g) => (
        <div key={g} className={`ruler ruler-${g}`} aria-hidden="true">
          {pair && <span className="ruler-name">{short[g]}</span>}
          <div
            className="ruler-bars"
            // Touch and drag along the bar to scrub through numbers; the lid above follows your finger.
            onPointerDown={(e) => {
              if (e.pointerType === "mouse") return;
              (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
              scrub(e, g);
            }}
            onPointerMove={(e) => { if (e.pointerType !== "mouse" && e.buttons) scrub(e, g); }}
          >
            {numbersFor(g).map((n) => {
              const sold = taken[g].has(n);
              const mine = inCart[g].includes(n);
              const owner = chosenBy[g].get(n);
              const state = sold ? "sold" : mine ? "cart" : owner !== undefined ? (owner === active.copy ? "on" : "picked") : "free";
              return (
                <button
                  key={n}
                  type="button"
                  tabIndex={-1}
                  data-state={state}
                  disabled={sold || mine}
                  title={`No. ${pad(n)}${sold ? ", unavailable" : mine ? ", in your cart" : ""}`}
                  onClick={() => choose(active.copy, g, n)}
                />
              );
            })}
          </div>
          <div className="ruler-scale"><span>1</span><span>{Math.round(BOX_COUNTS[g] / 2)}</span><span>{BOX_COUNTS[g]}</span></div>
        </div>
      ))}
      <p className="ruler-key" aria-hidden="true">
        <span className="k k-free" /> available <span className="k k-on" /> yours <span className="k k-sold" /> unavailable
      </p>

      <div className="picker-foot">
        <button
          type="button"
          className={`btn btn-add${phase !== "idle" ? ` is-${phase}` : ""}`}
          disabled={!ready || phase !== "idle"}
          onClick={() => {
            const chosen = copies;
            setPhase("adding");
            // A short beat so adding feels like something happened, then the box drops into the cart.
            setTimeout(() => {
              addCopies(slug, chosen);
              setAdded(chosen.length === 1 ? label(chosen[0]) : `${chosen.length} boxes`);
              setCopies([{}]);
              setActive({ copy: 0, game: games[0] });
              setPhase("added");
            }, 650);
          }}
        >
          {phase === "adding" ? (
            <><span className="btn-spinner" aria-hidden="true" /> Adding to your cart…</>
          ) : phase === "added" ? (
            <><span className="btn-tick" aria-hidden="true">✓</span> Added to cart</>
          ) : loading
            ? "Checking which numbers are free…"
            : copies.length === 1
              ? `Add ${label(copies[0])} to cart · ${rupees(total)}`
              : `Add ${copies.length} boxes to cart · ${rupees(total)}`}
        </button>
        <p className="added" aria-live="polite">
          {added && (
            <>
              {added} {added.endsWith("boxes") ? "are" : "is"} in your cart. <Link href="/cart">View cart</Link>
            </>
          )}
        </p>
      </div>
    </div>
  );
}

function Lid(props: {
  game: GameId;
  name?: string;
  value?: number;
  loading: boolean;
  active: boolean;
  onFocus: () => void;
  onRoll: (dir: 1 | -1) => void;
  onLucky: () => void;
  onType: (n: number) => string | null;
}) {
  const { game, name, value, loading, active } = props;
  const [draft, setDraft] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);

  const commit = () => {
    if (draft === null) return;
    const n = parseInt(draft, 10);
    setNote(draft.trim() === "" ? null : props.onType(Number.isNaN(n) ? -1 : n));
    setDraft(null);
  };

  return (
    <div className={`lid lid-${game}${active ? " lid-active" : ""}`} onFocusCapture={props.onFocus} onPointerDownCapture={props.onFocus}>
      {name && <span className="lid-name">{name}</span>}
      <div className="lid-face">
        <button type="button" className="lid-arrow" onClick={() => { props.onRoll(-1); setNote(null); }} aria-label="Previous free number" disabled={loading}>‹</button>
        <label className="lid-number">
          <span>No.</span>
          <input
            inputMode="numeric"
            maxLength={3}
            aria-label={`${name ?? "Box"} number`}
            value={draft ?? (value ? pad(value) : "···")}
            onFocus={(e) => { setDraft(value ? String(value) : ""); requestAnimationFrame(() => e.target.select()); }}
            onChange={(e) => setDraft(e.target.value.replace(/\D/g, "").slice(0, 3))}
            onBlur={commit}
            onKeyDown={(e) => {
              if (e.key === "Enter") (e.target as HTMLInputElement).blur();
              if (e.key === "ArrowUp") { e.preventDefault(); setDraft(null); props.onRoll(1); }
              if (e.key === "ArrowDown") { e.preventDefault(); setDraft(null); props.onRoll(-1); }
            }}
            disabled={loading}
          />
        </label>
        <button type="button" className="lid-arrow" onClick={() => { props.onRoll(1); setNote(null); }} aria-label="Next free number" disabled={loading}>›</button>
      </div>
      <button type="button" className="lid-lucky" onClick={() => { props.onLucky(); setNote(null); }} disabled={loading}>
        Lucky dip
      </button>
      {note && <p className="lid-note" role="status">{note}</p>}
    </div>
  );
}
