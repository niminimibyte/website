"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { shades } from "../shades";

/**
 * Find the pair: six blues that are all very close, and exactly two are the same.
 * Pick two; the second card slides onto the first so you can see them side by side, then it tells you.
 */

type Card = { id: number; hex: string; twin: boolean };
type Phase = "pick" | "stack" | "reveal";

const hexToHsl = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  const r = ((n >> 16) & 255) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2;
  const d = max - min;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  let h = 0;
  if (d) h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [(h * 60 + 360) % 360, s * 100, l * 100];
};
const hsl = (h: number, s: number, l: number) => `hsl(${h.toFixed(1)} ${Math.min(100, s).toFixed(1)}% ${Math.min(92, Math.max(14, l)).toFixed(1)}%)`;
const rand = (a: number, b: number) => a + Math.random() * (b - a);

function makeRound(level: number): { cards: Card[]; name: string } {
  const [name, hex] = shades[Math.floor(Math.random() * shades.length)];
  const [h, s, l] = hexToHsl(hex);
  const spread = Math.max(2.2, 8 - level * 0.9); // gets harder every round
  const cards: Card[] = [
    { id: 0, hex: hsl(h, s, l), twin: true },
    { id: 1, hex: hsl(h, s, l), twin: true },
  ];
  const used = new Set<string>();
  for (let i = 2; i < 6; i++) {
    let c = "";
    do {
      const dl = rand(0.6, 1) * spread * (Math.random() < 0.5 ? -1 : 1);
      const dh = rand(-1, 1) * spread * 0.9;
      c = hsl(h + dh, s + rand(-4, 4), l + dl);
    } while (used.has(c));
    used.add(c);
    cards.push({ id: i, hex: c, twin: false });
  }
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return { cards, name };
}

export default function ShadePair() {
  const [round, setRound] = useState<{ cards: Card[]; name: string } | null>(null);
  const [picked, setPicked] = useState<number[]>([]);
  const [phase, setPhase] = useState<Phase>("pick");
  const [score, setScore] = useState({ right: 0, played: 0 });
  const [shift, setShift] = useState<{ x: number; y: number } | null>(null);
  const refs = useRef<Record<number, HTMLButtonElement | null>>({});

  // Deal on the client only, so the server and browser agree on the first render.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- first deal happens after mount
    setRound(makeRound(0));
  }, []);

  const choose = (id: number) => {
    if (phase !== "pick" || picked.includes(id)) return;
    const next = [...picked, id];
    setPicked(next);
    if (next.length === 2) setPhase("stack");
  };

  // Work out how far the second card has to travel to sit on the first.
  useLayoutEffect(() => {
    if (phase !== "stack" || picked.length < 2) return;
    const a = refs.current[picked[0]]?.getBoundingClientRect();
    const b = refs.current[picked[1]]?.getBoundingClientRect();
    if (!a || !b) return;
    setShift({ x: a.left - b.left + a.width * 0.38, y: a.top - b.top + 10 });
    const hit = !!round && picked.every((id) => round.cards.find((c) => c.id === id)?.twin);
    const t = setTimeout(() => {
      setPhase("reveal");
      setScore((sc) => ({ right: sc.right + (hit ? 1 : 0), played: sc.played + 1 }));
    }, 700);
    return () => clearTimeout(t);
  }, [phase, picked, round]);

  const correct = !!round && picked.length === 2 && picked.every((id) => round.cards.find((c) => c.id === id)?.twin);

  const next = useCallback(() => {
    setRound(makeRound(score.right));
    setPicked([]);
    setShift(null);
    setPhase("pick");
  }, [score.right]);

  return (
    <div className={`sp sp-${phase}`}>
      <p className="sp-ask">
        {phase === "pick" && (picked.length === 0 ? "Two of these six are the same blue. Tap them." : "Now tap its twin.")}
        {phase === "stack" && "Let’s see…"}
        {phase === "reveal" && (correct ? `Same shade. That’s ${round?.name}. Good eyes.` : "Not the same. Look closely, then try the next one.")}
      </p>
      <div className="sp-grid">
        {round?.cards.map((c) => {
          const order = picked.indexOf(c.id);
          const moving = order === 1 && shift && phase !== "pick";
          const showTwin = phase === "reveal" && !correct && c.twin;
          return (
            <button
              key={`${round.name}-${c.id}`}
              ref={(el) => { refs.current[c.id] = el; }}
              type="button"
              className={`sp-card${order >= 0 ? " sp-picked" : ""}${showTwin ? " sp-twin" : ""}${phase !== "pick" && order < 0 ? " sp-fade" : ""}`}
              style={{ background: c.hex, transform: moving ? `translate(${shift!.x}px, ${shift!.y}px) rotate(4deg)` : undefined, zIndex: moving ? 3 : undefined }}
              onClick={() => choose(c.id)}
              aria-label={`Shade card ${c.id + 1}${order >= 0 ? ", picked" : ""}`}
              aria-pressed={order >= 0}
            >
              <span className="sp-ring" aria-hidden="true" />
            </button>
          );
        })}
        {phase === "reveal" && <span className={`sp-verdict ${correct ? "yes" : "no"}`}>{correct ? "Same" : "Not the same"}</span>}
      </div>
      <div className="sp-foot">
        <p className="bm-score">Pairs found <strong>{score.right}</strong> of <strong>{score.played}</strong></p>
        {phase === "reveal" && <button type="button" className="btn" onClick={next}>Next round</button>}
      </div>
    </div>
  );
}
