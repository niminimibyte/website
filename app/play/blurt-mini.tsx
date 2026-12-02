"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";

/**
 * A tiny BLURT! game: ten cards in a row. Each card shows a word and a rule; type a word that fits
 * before the timer runs out. A miss just says "Wrong!" and deals the next card. Three misses in a row bring up
 * a short "how to play" for the card that was missed. The score shows at the end.
 */

const ROUND = 10;
const HELP_STREAK = 3;
const pick = <T,>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)];

const WORDS = [
  "PIZZA", "MONSOON", "AUNTY", "BISCUIT", "ROCKET", "PILLOW", "DOSA", "PENGUIN", "TRAFFIC", "WEDDING",
  "BANANA", "SNEEZE", "AUTO", "GUITAR", "CHAI", "UMBRELLA", "DRAGON", "SANDWICH", "CRICKET", "MANGO",
  "HOLIDAY", "PARROT", "KETCHUP", "SCOOTER", "BALLOON", "COCONUT", "SUNDAY", "MIRROR", "UNICORN", "TIGER",
];

type RuleId = "first" | "last" | "shorter" | "longer" | "rhyme" | "achoo";
type Rule = { id: RuleId; title: string; art?: string; tone?: string };
const RULES: Rule[] = [
  { id: "first", title: "First letter", art: "/cards/blurt-first.png" },
  { id: "last", title: "Last letter", art: "/cards/blurt-last.png" },
  { id: "shorter", title: "Shorter", art: "/cards/blurt-shorter.png" },
  { id: "longer", title: "Longer", tone: "#ffb36b" },
  { id: "rhyme", title: "Rhyme", tone: "#f2a7d0" },
  { id: "achoo", title: "ACHOO!", art: "/cards/blurt-achoo.png" },
];
const WEIGHTS: Record<RuleId, number> = { first: 3, last: 3, shorter: 2, longer: 2, rhyme: 2, achoo: 1 };
const dealRule = () => {
  const bag = RULES.flatMap((r) => Array(WEIGHTS[r.id]).fill(r) as Rule[]);
  return pick(bag);
};

const tail = (w: string) => w.toLowerCase().match(/[aeiouy]+[^aeiouy]*$/)?.[0] ?? w.toLowerCase().slice(-2);

function ask(rule: Rule, w: string) {
  switch (rule.id) {
    case "first": return `A word starting with ${w[0]}`;
    case "last": return `A word ending with ${w[w.length - 1]}`;
    case "shorter": return `A word shorter than ${w.length} letters`;
    case "longer": return `A word longer than ${w.length} letters`;
    case "rhyme": return `A word that rhymes with ${w}`;
    case "achoo": return "Everyone: type “bless you”";
  }
}

/** Returns null when the answer fits, or a plain sentence saying what went wrong. */
function check(rule: Rule, w: string, raw: string): string | null {
  const a = raw.trim().toUpperCase();
  if (rule.id === "achoo") return /^BLESS\s*(YOU|U)!?$/.test(a) ? null : `ACHOO! wanted “bless you”, and you typed “${raw.trim() || "nothing"}”.`;
  if (!a) return "You didn't type a word.";
  if (!/^[A-Z]+$/.test(a)) return `“${raw.trim()}” isn't a single word. Letters only, no spaces.`;
  if (a.length < 2 || !/[AEIOUY]/.test(a)) return `“${a}” doesn't look like a word.`;
  if (a === w) return `You said the same word back. ${w} doesn't count.`;
  switch (rule.id) {
    case "first": return a[0] === w[0] ? null : `${a} starts with ${a[0]}, but First Letter needed a word starting with ${w[0]}, the first letter of ${w}.`;
    case "last": return a[a.length - 1] === w[w.length - 1] ? null : `${a} ends with ${a[a.length - 1]}, but Last Letter needed ${w[w.length - 1]}.`;
    case "shorter": return a.length < w.length ? null : `${a} has ${a.length} letters. Shorter needed fewer than ${w.length}, the length of ${w}.`;
    case "longer": return a.length > w.length ? null : `${a} has ${a.length} letters. Longer needed more than ${w.length}, the length of ${w}.`;
    case "rhyme": {
      const ok = tail(a) === tail(w) || a.slice(-2) === w.slice(-2);
      return ok ? null : `${a} doesn't rhyme with ${w}. A rhyme ends with the same sound, like -${tail(w).toUpperCase()}.`;
    }
  }
}


function howTo(rule: Rule, w: string) {
  const ex = (f: (x: string) => boolean) => WORDS.find((x) => x !== w && f(x));
  const last = w[w.length - 1];
  switch (rule.id) {
    case "first": return { how: "Your word starts with the same letter as the word on the table.", eg: `${w} → ${ex((x) => x[0] === w[0]) ?? w[0] + "…"}` };
    case "last": return { how: "Your word ends with the same letter as the word on the table.", eg: `${w} → ${ex((x) => x[x.length - 1] === last) ?? "…" + last}` };
    case "shorter": return { how: "Your word has fewer letters than the word on the table.", eg: `${w} (${w.length}) → ${ex((x) => x.length < w.length) ?? "CAT"}` };
    case "longer": return { how: "Your word has more letters than the word on the table.", eg: `${w} (${w.length}) → ${ex((x) => x.length > w.length) ?? "UMBRELLA"}` };
    case "rhyme": return { how: "Your word ends with the same sound as the word on the table.", eg: `${w} → any word ending in -${tail(w).toUpperCase()}` };
    case "achoo": return { how: "ACHOO! is a dark card: everyone says “Bless you!” at once.", eg: "ACHOO! → BLESS YOU" };
  }
}

type Phase = "idle" | "live" | "right" | "wrong" | "help" | "done";

export default function BlurtMini() {
  const [seconds, setSeconds] = useState<3 | 5>(5);
  const [phase, setPhase] = useState<Phase>("idle");
  const [word, setWord] = useState("SMART");
  const [rule, setRule] = useState<Rule>(RULES[0]);
  const [answer, setAnswer] = useState("");
  const [left, setLeft] = useState(5);
  const [card, setCard] = useState(0);
  const [score, setScore] = useState(0);
  const [late, setLate] = useState(false);
  const [streak, setStreak] = useState(0);
  const [missedCard, setMissedCard] = useState<{ rule: Rule; word: string } | null>(null);
  const [best, setBest] = useState(0);
  const start = useRef(0);
  const raf = useRef(0);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read the saved best score once
    setBest(Number(localStorage.getItem("nm-blurt-best10") ?? 0));
  }, []);

  const deal = useCallback((n: number) => {
    if (n >= ROUND) {
      setPhase("done");
      return;
    }
    setWord((w) => {
      let next = pick(WORDS);
      while (next === w) next = pick(WORDS);
      return next;
    });
    setRule(dealRule());
    setAnswer("");
    setCard(n);
    setLeft(seconds);
    setPhase("live");
    start.current = performance.now();
  }, [seconds]);

  const missed = useCallback((timedOut: boolean) => {
    cancelAnimationFrame(raf.current);
    setLate(timedOut);
    setMissedCard({ rule, word });
    setStreak((n) => n + 1);
    setPhase("wrong");
  }, [rule, word]);

  // Countdown while a card is live.
  useEffect(() => {
    if (phase !== "live") return;
    input.current?.focus({ preventScroll: true });
    const loop = () => {
      const t = seconds - (performance.now() - start.current) / 1000;
      if (t <= 0) {
        setLeft(0);
        missed(true);
        return;
      }
      setLeft(t);
      raf.current = requestAnimationFrame(loop);
    };
    raf.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf.current);
  }, [phase, card, seconds, missed]);

  // After a right answer or a miss, move on by itself.
  useEffect(() => {
    if (phase !== "right" && phase !== "wrong") return;
    const t = setTimeout(() => {
      if (phase === "wrong" && streak >= HELP_STREAK && card + 1 < ROUND) setPhase("help");
      else deal(card + 1);
    }, phase === "right" ? 700 : 1100);
    return () => clearTimeout(t);
  }, [phase, card, deal, streak]);

  const keepGoing = () => {
    setStreak(0);
    deal(card + 1);
  };

  // Save the best score when a round ends.
  useEffect(() => {
    if (phase !== "done" || score <= best) return;
    localStorage.setItem("nm-blurt-best10", String(score));
    // eslint-disable-next-line react-hooks/set-state-in-effect -- keep the shown best in step with storage
    setBest(score);
  }, [phase, score, best]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (phase !== "live") return;
    if (check(rule, word, answer)) return missed(false);
    cancelAnimationFrame(raf.current);
    setScore((s) => s + 1);
    setStreak(0);
    setPhase("right");
  };

  const begin = () => {
    setScore(0);
    setStreak(0);
    deal(0);
  };

  const pct = Math.max(0, left / seconds);
  const showCard = phase !== "idle";

  return (
    <div className={`bm bm-${phase}`}>
      <div className="bm-table">
        <div className="bm-top">
          <div className="bm-word">
            <span className="bm-label">The word is</span>
            <strong key={word}>{phase === "idle" ? "SMART" : word}</strong>
          </div>
          <div className="bm-toggle" role="group" aria-label="Timer">
            {([3, 5] as const).map((s) => (
              <button key={s} type="button" aria-pressed={seconds === s} onClick={() => setSeconds(s)} disabled={phase === "live"}>{s}s</button>
            ))}
          </div>
        </div>

        <div className="bm-cards">
          <span className="bm-deck" aria-hidden="true">
            <Image src="/cards/blurt-back.png" alt="" width={210} height={332} />
          </span>
          <div className="bm-card" key={card + (showCard ? 100 : 0)}>
            {!showCard || phase === "done" ? (
              <Image src="/cards/blurt-back.png" alt="A face-down BLURT! card" width={210} height={332} />
            ) : rule.art ? (
              <Image src={rule.art} alt={`${rule.title} card`} width={210} height={332} />
            ) : (
              <span className="bm-css-card" style={{ ["--tone" as string]: rule.tone }}><b>{rule.title.toUpperCase()}</b><i aria-hidden="true" /></span>
            )}
          </div>
        </div>

        <div className="bm-ask" aria-live="polite">
          {phase === "idle" && <p>Ten cards. Each one has a rule: type a word that fits before the timer runs out.</p>}
          {(phase === "live" || phase === "right") && <p className="bm-rule">{ask(rule, word)}</p>}
          {phase === "wrong" && <p className="bm-miss">{late ? "Time’s up!" : "Wrong!"}</p>}
          {phase === "done" && (
            <div className="bm-final">
              <p className="bm-final-score"><strong>{score}</strong> / {ROUND}</p>
              <p className="bm-rule">{score >= 8 ? "Proper BLURT! reflexes." : score >= 5 ? "Not bad at all." : "Warm-up round. Go again."}{score > 0 && score >= best ? " That’s your best yet." : ""}</p>
            </div>
          )}
        </div>

        <form className="bm-controls" onSubmit={submit}>
          <span className="bm-timer" style={{ ["--p" as string]: phase === "live" ? pct : 1 }} aria-label={`${Math.ceil(left)} seconds left`}>
            <span>{phase === "live" ? Math.ceil(left) : seconds}</span>
          </span>
          {(phase === "live" || phase === "right" || phase === "wrong") ? (
            <>
              <input
                ref={input}
                className="bm-input"
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="Your word"
                aria-label="Your word"
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                readOnly={phase !== "live"}
              />
              <button type="submit" className="btn bm-go" disabled={phase !== "live"}>{phase === "right" ? "✓" : "Go"}</button>
            </>
          ) : phase === "done" ? (
            <button type="button" className="btn" onClick={begin}>Play again</button>
          ) : phase === "idle" ? (
            <button type="button" className="btn" onClick={begin}>Deal ten cards</button>
          ) : null}
        </form>

        {phase === "help" && missedCard && (() => {
          const h = howTo(missedCard.rule, missedCard.word);
          return (
            <div className="bm-cover" role="dialog" aria-label="How to play">
              <button type="button" className="bm-x" aria-label="Close and keep playing" onClick={keepGoing}>×</button>
              <div className="bm-cover-body">
                <p className="bm-cover-title">Tricky run. Here’s how it works.</p>
                <p>A word is on the table. The card says how your word has to follow it. Type it before the {seconds}-second timer runs out.</p>
                <p><strong>{missedCard.rule.title}:</strong> {h.how}</p>
                <p className="bm-eg">{h.eg}</p>
                <div className="bm-cover-actions">
                  <button type="button" className="btn" onClick={keepGoing}>Keep playing</button>
                  {seconds === 3 && <button type="button" className="text-link bm-link" onClick={() => { setSeconds(5); keepGoing(); }}>Switch to 5 seconds</button>}
                </div>
              </div>
            </div>
          );
        })()}
      </div>
      <p className="bm-score">
        Card <strong>{Math.min(card + (phase === "idle" ? 0 : 1), ROUND)}</strong> of {ROUND} <span aria-hidden="true">·</span> Score <strong>{score}</strong> <span aria-hidden="true">·</span> Best <strong>{best}</strong>
      </p>
    </div>
  );
}
