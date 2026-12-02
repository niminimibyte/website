"use client";

import { useEffect, useState } from "react";
import { shades } from "../shades";

/**
 * Find the pair, played with the real deck. Six cards lie face up in the pool: two of one shade,
 * and four of its closest neighbours from the 25 in the box. Tap two. Both flip over, and the
 * code names on the gold backs settle it, exactly like a challenge in the real game.
 * Wrong? One more try. Still wrong? The real pair turns over before the next pool.
 */

type Card = { key: string; name: string; hex: string; twin: boolean; tilt: number };
type Phase = "pick" | "reveal" | "retry" | "won" | "answer";

const TRIES = 2;

// Perceptual distance between two shades (OKLab), so "closest neighbours" means what your eyes think.
const lin = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const oklab = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => lin(parseInt(hex.slice(i, i + 2), 16) / 255));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
};
const LAB = Object.fromEntries(shades.map(([n, h]) => [n, oklab(h)]));
const dist = (a: string, b: string) => Math.hypot(...LAB[a].map((v, i) => v - LAB[b][i]));

const shuffle = <T,>(list: T[]) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

function makePool(level: number, round: number): Card[] {
  const [name, hex] = shades[Math.floor(Math.random() * shades.length)];
  // The better you get, the closer the neighbours.
  const near = shades.filter(([n]) => n !== name).sort((a, b) => dist(name, a[0]) - dist(name, b[0])).slice(0, Math.max(4, 8 - level));
  const decoys = shuffle(near).slice(0, 4);
  const cards = [[name, hex], [name, hex], ...decoys].map(([n, h], i) => ({
    key: `${round}-${i}`, name: n, hex: h, twin: n === name, tilt: Math.round((Math.random() * 2 - 1) * 40) / 10,
  }));
  return shuffle(cards);
}

export default function ShadePair() {
  const [round, setRound] = useState(0);
  const [cards, setCards] = useState<Card[] | null>(null);
  const [picked, setPicked] = useState<string[]>([]);
  const [phase, setPhase] = useState<Phase>("pick");
  const [triesLeft, setTriesLeft] = useState(TRIES);
  const [score, setScore] = useState({ right: 0, played: 0 });

  // Deal on the client only, so the server and browser agree on the first render.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- first deal happens after mount
    setCards(makePool(0, 0));
  }, []);

  const byKey = (k: string) => cards?.find((c) => c.key === k);
  const [a, b] = picked.map(byKey);
  const match = !!a && !!b && a.name === b.name;

  const choose = (key: string) => {
    if (phase !== "pick" || picked.includes(key)) return;
    const next = [...picked, key];
    setPicked(next);
    if (next.length === 2) setPhase("reveal");
  };

  // Both picked cards turn over; the code names decide.
  useEffect(() => {
    if (phase !== "reveal") return;
    const t = setTimeout(() => {
      if (match) {
        setPhase("won");
        setScore((s) => ({ right: s.right + 1, played: s.played + 1 }));
      } else if (triesLeft > 1) {
        setTriesLeft((n) => n - 1);
        setPhase("retry");
      } else {
        setTriesLeft(0);
        setPhase("answer");
        setScore((s) => ({ ...s, played: s.played + 1 }));
      }
    }, 900);
    return () => clearTimeout(t);
  }, [phase, match, triesLeft]);

  // Wrong with a try left: let them read the names, then turn the cards back.
  useEffect(() => {
    if (phase !== "retry") return;
    const t = setTimeout(() => { setPicked([]); setPhase("pick"); }, 1800);
    return () => clearTimeout(t);
  }, [phase]);

  const next = () => {
    const r = round + 1;
    setRound(r);
    setCards(makePool(score.right, r));
    setPicked([]);
    setTriesLeft(TRIES);
    setPhase("pick");
  };

  const shown = (c: Card) =>
    (picked.includes(c.key) && phase !== "pick") || (phase === "answer" && c.twin);
  const message =
    phase === "pick"
      ? picked.length === 0
        ? triesLeft < TRIES ? "One more try." : "Two of these are exactly the same blue."
        : "And its twin?"
      : phase === "reveal"
        ? "Turning them over…"
        : phase === "won"
          ? `${a!.name} and ${b!.name}. A pair.`
          : phase === "retry"
            ? `${a!.name} and ${b!.name}. Not a pair.`
            : `The pair was ${cards!.find((c) => c.twin)!.name}.`;

  return (
    <div className={`fp fp-${phase}`}>
      <div className="fp-head">
        <p className="fp-ask" aria-live="polite" key={message}>{message}</p>
        <p className="fp-score">
          <span>Pairs</span> <strong>{score.right}</strong><i>/</i>{score.played}
          <span className="fp-tries" aria-label={`${triesLeft} ${triesLeft === 1 ? "try" : "tries"} left`}>
            {Array.from({ length: TRIES }, (_, i) => <b key={i} data-on={i < triesLeft ? "" : undefined} />)}
          </span>
        </p>
      </div>

      <div className="fp-pool">
        {cards?.map((c, i) => {
          const flipped = shown(c);
          const sel = picked.includes(c.key);
          return (
            <button
              key={c.key}
              type="button"
              className={`fp-card${sel ? " is-picked" : ""}${flipped ? " is-flipped" : ""}${phase === "won" && c.twin ? " is-pair" : ""}${phase === "answer" && c.twin ? " is-pair" : ""}`}
              style={{ ["--tilt" as string]: `${c.tilt}deg`, ["--i" as string]: i }}
              onClick={() => choose(c.key)}
              aria-pressed={sel}
              aria-label={flipped ? `Card ${i + 1}: ${c.name}` : `Card ${i + 1}`}
              disabled={phase !== "pick" && !sel}
            >
              <span className="fp-inner">
                <span className="fp-face" style={{ background: c.hex }} />
                <span className="fp-back">
                  <svg viewBox="0 0 60 60" aria-hidden="true">
                    <circle cx="30" cy="30" r="27" className="fp-dots" />
                    <circle cx="30" cy="30" r="22" />
                    <circle cx="30" cy="25" r="8" />
                    <circle cx="30" cy="35" r="8" />
                  </svg>
                  <span className="fp-name">{c.name}</span>
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="fp-foot">
        <p className="fp-note">The real deck: every shade here is one of the 25 in the box.</p>
        {(phase === "won" || phase === "answer") && <button type="button" className="fw-btn" onClick={next}>Next pool</button>}
      </div>
    </div>
  );
}
