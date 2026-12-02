"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

/**
 * Find the pair: six blues, exactly two identical. Pick two; the second card slides onto the first
 * to compare. Wrong? One more try. Still wrong? The real pair slides together before the next six.
 *
 * Colours are made in OKLab (a space where equal distances look equally different), so every decoy is
 * guaranteed to be at least MIN apart from the pair and from each other: close, but never a lookalike.
 */

type Card = { id: number; css: string; twin: boolean };
type Phase = "pick" | "stack" | "retry" | "won" | "answer";
type Lab = [number, number, number];

const TRIES = 2;

const lch = (L: number, C: number, H: number): Lab => [L, C * Math.cos((H * Math.PI) / 180), C * Math.sin((H * Math.PI) / 180)];
const dist = (a: Lab, b: Lab) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const rand = (a: number, b: number) => a + Math.random() * (b - a);

function makeRound(level: number): Card[] {
  // Gap between distinct cards shrinks a little each round, but never below an easy-to-see floor.
  let MIN = Math.max(0.038, 0.05 - level * 0.003);
  const base = { L: rand(0.5, 0.78), C: rand(0.1, 0.15), H: rand(232, 258) };
  const baseLab = lch(base.L, base.C, base.H);
  let chosen: { lab: Lab; css: string }[] = [];
  for (let attempt = 0; chosen.length < 4 && attempt < 6; attempt++, MIN = Math.max(0.032, MIN * 0.94)) {
    const MAX = MIN * 1.7;
    chosen = [];
    for (let guard = 0; chosen.length < 4 && guard < 6000; guard++) {
      const c = {
        L: Math.min(0.88, Math.max(0.38, base.L + rand(-0.09, 0.09))),
        C: Math.max(0.05, base.C + rand(-0.04, 0.04)),
        H: base.H + rand(-8, 8),
      };
      const lab = lch(c.L, c.C, c.H);
      const d = dist(lab, baseLab);
      if (d < MIN || d > MAX) continue;
      if (chosen.some((o) => dist(o.lab, lab) < MIN * 0.8)) continue;
      chosen.push({ lab, css: `oklch(${c.L.toFixed(3)} ${c.C.toFixed(3)} ${c.H.toFixed(1)})` });
    }
  }
  const baseCss = `oklch(${base.L.toFixed(3)} ${base.C.toFixed(3)} ${base.H.toFixed(1)})`;
  const cards: Card[] = [
    { id: 0, css: baseCss, twin: true },
    { id: 1, css: baseCss, twin: true },
    ...chosen.map((c, i) => ({ id: i + 2, css: c.css, twin: false })),
  ];
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards;
}

export default function ShadePair() {
  const [cards, setCards] = useState<Card[] | null>(null);
  const [deal, setDeal] = useState(0);
  const [picked, setPicked] = useState<number[]>([]);
  const [stack, setStack] = useState<number[]>([]); // the two cards being slid together
  const [phase, setPhase] = useState<Phase>("pick");
  const [triesLeft, setTriesLeft] = useState(TRIES);
  const [score, setScore] = useState({ right: 0, played: 0 });
  const [shift, setShift] = useState<{ x: number; y: number } | null>(null);
  const refs = useRef<Record<number, HTMLButtonElement | null>>({});

  // Deal on the client only, so the server and browser agree on the first render.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- first deal happens after mount
    setCards(makeRound(0));
  }, []);

  const isPair = (ids: number[]) => !!cards && ids.length === 2 && ids.every((id) => cards.find((c) => c.id === id)?.twin);

  const choose = (id: number) => {
    if (phase !== "pick" || picked.includes(id)) return;
    const next = [...picked, id];
    setPicked(next);
    if (next.length === 2) {
      setStack(next);
      setPhase("stack");
    }
  };

  // Slide the second card of `stack` onto the first.
  useLayoutEffect(() => {
    if (stack.length < 2) return;
    const a = refs.current[stack[0]]?.getBoundingClientRect();
    const b = refs.current[stack[1]]?.getBoundingClientRect();
    if (!a || !b) return;
    setShift({ x: a.left - b.left + a.width * 0.38, y: a.top - b.top + 10 });
  }, [stack]);

  // After the slide, decide what happens.
  useEffect(() => {
    if (phase !== "stack") return;
    const hit = isPair(stack);
    const t = setTimeout(() => {
      if (hit) {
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
    }, 750);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs once per slide
  }, [phase, stack]);

  // Wrong guess with a try left: show "Not the same", then put the cards back.
  useEffect(() => {
    if (phase !== "retry") return;
    const t = setTimeout(() => {
      setStack([]);
      setShift(null);
      setPicked([]);
      setPhase("pick");
    }, 1300);
    return () => clearTimeout(t);
  }, [phase]);

  // Out of tries: after a beat, slide the real pair together.
  useEffect(() => {
    if (phase !== "answer" || !cards) return;
    const t = setTimeout(() => {
      setShift(null);
      setStack(cards.filter((c) => c.twin).map((c) => c.id));
    }, 1100);
    return () => clearTimeout(t);
  }, [phase, cards]);

  const next = () => {
    setCards(makeRound(score.right));
    setDeal((d) => d + 1);
    setPicked([]);
    setStack([]);
    setShift(null);
    setTriesLeft(TRIES);
    setPhase("pick");
  };

  const answerShown = phase === "answer" && stack.length === 2 && isPair(stack);
  const message =
    phase === "pick"
      ? picked.length === 0
        ? triesLeft < TRIES ? "One more try. Which two match?" : "Two of these six are the same blue. Tap them."
        : "Now tap its twin."
      : phase === "stack"
        ? "Let’s see…"
        : phase === "won"
          ? "Same shade. Good eyes."
          : phase === "retry"
            ? "Not the same. Have another go."
            : answerShown
              ? "These two were the pair."
              : "Not the same either.";

  return (
    <div className={`sp sp-${phase}`}>
      <p className="sp-ask" aria-live="polite">{message}</p>
      <div className="sp-grid">
        {cards?.map((c) => {
          const moving = stack[1] === c.id && shift && phase !== "pick";
          const inStack = stack.includes(c.id);
          const faded = phase !== "pick" && !inStack;
          return (
            <button
              key={`${deal}-${c.id}`}
              ref={(el) => { refs.current[c.id] = el; }}
              type="button"
              className={`sp-card${picked.includes(c.id) || inStack ? " sp-picked" : ""}${faded ? " sp-fade" : ""}`}
              style={{ background: c.css, transform: moving ? `translate(${shift!.x}px, ${shift!.y}px) rotate(4deg)` : undefined, zIndex: moving ? 3 : undefined }}
              onClick={() => choose(c.id)}
              aria-label={`Shade card ${c.id + 1}`}
              aria-pressed={picked.includes(c.id)}
            >
              <span className="sp-ring" aria-hidden="true" />
            </button>
          );
        })}
        {(phase === "won" || phase === "retry" || answerShown) && (
          <span className={`sp-verdict ${phase === "retry" ? "no" : "yes"}`}>{phase === "retry" ? "Not the same" : answerShown ? "The pair" : "Same"}</span>
        )}
      </div>
      <div className="sp-foot">
        <p className="bm-score">
          Pairs found <strong>{score.right}</strong> of <strong>{score.played}</strong>
          {phase === "pick" && <span> · {triesLeft} {triesLeft === 1 ? "try" : "tries"} left</span>}
        </p>
        {(phase === "won" || answerShown) && <button type="button" className="btn" onClick={next}>Next six</button>}
      </div>
    </div>
  );
}
