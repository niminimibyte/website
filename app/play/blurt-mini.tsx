"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

/** A tiny BLURT! round: a word, a rule card, three seconds. Say a word out loud, then tap before time runs out. */

const SECONDS = 3;
const pick = <T,>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)];

const WORDS = [
  "PIZZA", "MONSOON", "AUNTY", "BISCUIT", "ROCKET", "PILLOW", "DOSA", "PENGUIN", "TRAFFIC", "WEDDING",
  "BANANA", "SNEEZE", "AUTO", "GUITAR", "CHAI", "UMBRELLA", "DRAGON", "SANDWICH", "TOOTHBRUSH", "CRICKET",
  "MANGO", "HOLIDAY", "PARROT", "KETCHUP", "SCOOTER", "BALLOON", "COCONUT", "SUNDAY", "MIRROR", "UNICORN",
];

type Rule = { id: string; title: string; ask: (w: string) => string; art?: string; tone?: string; everyone?: boolean };
const RULES: Rule[] = [
  { id: "first", title: "First letter", art: "/cards/blurt-first.png", ask: (w) => `A word starting with ${w[0]}` },
  { id: "last", title: "Last letter", art: "/cards/blurt-last.png", ask: (w) => `A word starting with ${w[w.length - 1]}` },
  { id: "shorter", title: "Shorter", art: "/cards/blurt-shorter.png", ask: (w) => `A word shorter than ${w.length} letters` },
  { id: "rhyme", title: "Rhyme", tone: "#f2a7d0", ask: (w) => `Something that rhymes with ${w}` },
  { id: "connect", title: "Connect", tone: "#7cc7f2", ask: (w) => `Something that goes with ${w}` },
  { id: "longer", title: "Longer", tone: "#ffb36b", ask: (w) => `A word longer than ${w.length} letters` },
  { id: "achoo", title: "ACHOO!", art: "/cards/blurt-achoo.png", everyone: true, ask: () => "Quick, say “Bless you!”" },
];

type Phase = "idle" | "live" | "won" | "out";

export default function BlurtMini() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [word, setWord] = useState("SMART");
  const [rule, setRule] = useState<Rule>(RULES[3]);
  const [left, setLeft] = useState(SECONDS);
  const [streak, setStreak] = useState(0);
  const [best, setBest] = useState(0);
  const [flip, setFlip] = useState(0);
  const start = useRef(0);
  const raf = useRef(0);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read the saved best streak once
    setBest(Number(localStorage.getItem("nm-blurt-best") ?? 0));
  }, []);

  // Run the countdown while a card is live.
  useEffect(() => {
    if (phase !== "live") return;
    const loop = () => {
      const t = SECONDS - (performance.now() - start.current) / 1000;
      if (t <= 0) {
        setLeft(0);
        setPhase("out");
        return;
      }
      setLeft(t);
      raf.current = requestAnimationFrame(loop);
    };
    raf.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf.current);
  }, [phase, flip]);

  const deal = useCallback(() => {
    cancelAnimationFrame(raf.current);
    setWord((w) => {
      let next = pick(WORDS);
      while (next === w) next = pick(WORDS);
      return next;
    });
    setRule(pick(RULES));
    setFlip((f) => f + 1);
    setLeft(SECONDS);
    setPhase("live");
    start.current = performance.now();
  }, []);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const said = () => {
    if (phase !== "live") return;
    cancelAnimationFrame(raf.current);
    const s = streak + 1;
    setStreak(s);
    if (s > best) {
      setBest(s);
      localStorage.setItem("nm-blurt-best", String(s));
    }
    setPhase("won");
    setTimeout(deal, 650);
  };

  const restart = () => {
    setStreak(0);
    deal();
  };

  const pct = Math.max(0, left / SECONDS);

  return (
    <div className={`bm bm-${phase}`}>
      <div className="bm-table">
        <div className="bm-word">
          <span className="bm-label">The word is</span>
          <strong key={word}>{phase === "idle" ? "SMART" : word}</strong>
        </div>

        <div className="bm-cards">
          <span className="bm-deck" aria-hidden="true">
            <Image src="/cards/blurt-back.png" alt="" width={210} height={332} />
          </span>
          <div className="bm-card" key={flip} data-rule={rule.id} aria-live="polite">
            {phase === "idle" ? (
              <Image src="/cards/blurt-back.png" alt="A face-down BLURT! card" width={210} height={332} />
            ) : rule.art ? (
              <Image src={rule.art} alt={`${rule.title} card`} width={210} height={332} />
            ) : (
              <span className="bm-css-card" style={{ ["--tone" as string]: rule.tone }}>
                <b>{rule.title.toUpperCase()}</b>
                <i aria-hidden="true" />
              </span>
            )}
          </div>
        </div>

        <div className="bm-ask">
          {phase === "idle" && <p>Draw a card, say a word that fits it out loud, then tap before the timer runs out.</p>}
          {(phase === "live" || phase === "won") && <p className="bm-rule">{rule.ask(word)}</p>}
          {phase === "out" && <p className="bm-rule">Too slow! {streak > 0 ? `You lasted ${streak} ${streak === 1 ? "round" : "rounds"}.` : "Happens to everyone."}</p>}
        </div>

        <div className="bm-controls">
          <span className="bm-timer" style={{ ["--p" as string]: pct }} aria-label={`${Math.ceil(left)} seconds left`}>
            <span>{phase === "live" ? Math.ceil(left) : phase === "out" ? 0 : SECONDS}</span>
          </span>
          {phase === "idle" && <button type="button" className="btn" onClick={deal}>Draw a card</button>}
          {(phase === "live" || phase === "won") && (
            <button type="button" className="btn bm-said" onClick={said} disabled={phase === "won"}>
              {rule.everyone ? "Bless you!" : "Said it!"}
            </button>
          )}
          {phase === "out" && <button type="button" className="btn" onClick={restart}>Play again</button>}
        </div>
      </div>
      <p className="bm-score">
        Streak <strong>{streak}</strong> <span aria-hidden="true">·</span> Best <strong>{best}</strong>
      </p>
    </div>
  );
}
