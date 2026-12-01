"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";

/**
 * A tiny BLURT! game: ten cards in a row. Each card shows a word and a rule; type a word that fits
 * before the timer runs out. The first three misses offer a "How to play" that explains that exact mistake.
 */

const ROUND = 10;
const HELP_MISSES = 3;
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
    case "last": return `A word starting with ${w[w.length - 1]}`;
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
    case "last": return a[0] === w[w.length - 1] ? null : `${a} starts with ${a[0]}, but Last Letter needed ${w[w.length - 1]}, the last letter of ${w}.`;
    case "shorter": return a.length < w.length ? null : `${a} has ${a.length} letters. Shorter needed fewer than ${w.length}, the length of ${w}.`;
    case "longer": return a.length > w.length ? null : `${a} has ${a.length} letters. Longer needed more than ${w.length}, the length of ${w}.`;
    case "rhyme": {
      const ok = tail(a) === tail(w) || a.slice(-2) === w.slice(-2);
      return ok ? null : `${a} doesn't rhyme with ${w}. A rhyme ends with the same sound, like -${tail(w).toUpperCase()}.`;
    }
  }
}

function rules(rule: Rule, w: string) {
  const ex = (f: (x: string) => boolean) => WORDS.find((x) => x !== w && f(x));
  switch (rule.id) {
    case "first": return { how: `First Letter: your word starts with the same letter as the word on the table.`, eg: `${w} → ${ex((x) => x[0] === w[0]) ?? w[0] + "…"}` };
    case "last": return { how: `Last Letter: your word starts with the last letter of the word on the table.`, eg: `${w} → ${ex((x) => x[0] === w[w.length - 1]) ?? w[w.length - 1] + "…"}` };
    case "shorter": return { how: `Shorter: your word has fewer letters than the word on the table.`, eg: `${w} (${w.length}) → ${ex((x) => x.length < w.length) ?? "CAT"}` };
    case "longer": return { how: `Longer: your word has more letters than the word on the table.`, eg: `${w} (${w.length}) → ${ex((x) => x.length > w.length) ?? "UMBRELLA"}` };
    case "rhyme": return { how: `Rhyme: your word ends with the same sound as the word on the table.`, eg: `${w} → any word ending in -${tail(w).toUpperCase()}` };
    case "achoo": return { how: `ACHOO! is a dark card: everyone at the table says “Bless you!” at once. The last one to say it keeps the card.`, eg: "ACHOO! → BLESS YOU" };
  }
}

type Phase = "idle" | "live" | "right" | "wrong" | "help" | "rules" | "done";
type Miss = { rule: Rule; word: string; why: string };

export default function BlurtMini() {
  const [seconds, setSeconds] = useState<3 | 5>(5);
  const [phase, setPhase] = useState<Phase>("idle");
  const [word, setWord] = useState("SMART");
  const [rule, setRule] = useState<Rule>(RULES[0]);
  const [answer, setAnswer] = useState("");
  const [left, setLeft] = useState(5);
  const [card, setCard] = useState(0);
  const [score, setScore] = useState(0);
  const [misses, setMisses] = useState(0);
  const [miss, setMiss] = useState<Miss | null>(null);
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

  const missed = useCallback((why: string) => {
    cancelAnimationFrame(raf.current);
    setMiss({ rule, word, why });
    const count = misses + 1;
    setMisses(count);
    setPhase(count <= HELP_MISSES ? "help" : "wrong");
  }, [rule, word, misses]);

  // Countdown while a card is live.
  useEffect(() => {
    if (phase !== "live") return;
    input.current?.focus({ preventScroll: true });
    const loop = () => {
      const t = seconds - (performance.now() - start.current) / 1000;
      if (t <= 0) {
        setLeft(0);
        missed(`The ${seconds}-second timer ran out before you answered.`);
        return;
      }
      setLeft(t);
      raf.current = requestAnimationFrame(loop);
    };
    raf.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf.current);
  }, [phase, card, seconds, missed]);

  // After a right answer, or a miss without the help cover, move on by itself.
  useEffect(() => {
    if (phase !== "right" && phase !== "wrong") return;
    const t = setTimeout(() => deal(card + 1), phase === "right" ? 700 : 1800);
    return () => clearTimeout(t);
  }, [phase, card, deal]);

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
    const why = check(rule, word, answer);
    if (why) return missed(why);
    cancelAnimationFrame(raf.current);
    setScore((s) => s + 1);
    setPhase("right");
  };

  const begin = () => {
    setScore(0);
    setMisses(0);
    deal(0);
  };

  const pct = Math.max(0, left / seconds);
  const showCard = phase !== "idle";
  const explain = miss ? rules(miss.rule, miss.word) : null;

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
          {phase === "wrong" && miss && <p className="bm-rule bm-why">{miss.why}</p>}
          {phase === "done" && <p className="bm-rule">You got {score} of {ROUND}. {score >= 8 ? "Proper BLURT! reflexes." : score >= 5 ? "Not bad at all." : "Warm-up round. Go again."}</p>}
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

        {(phase === "help" || phase === "rules") && miss && (
          <div className="bm-cover" role="dialog" aria-label={phase === "rules" ? "How to play" : "Missed that one"}>
            <button type="button" className="bm-x" aria-label="Close and keep playing" onClick={() => deal(card + 1)}>×</button>
            {phase === "help" ? (
              <div className="bm-cover-body">
                <p className="bm-cover-title">Missed that one.</p>
                <p>{miss.why}</p>
                <div className="bm-cover-actions">
                  <button type="button" className="btn" onClick={() => setPhase("rules")}>How to play</button>
                  <button type="button" className="text-link bm-link" onClick={() => deal(card + 1)}>Next card</button>
                </div>
              </div>
            ) : (
              <div className="bm-cover-body">
                <p className="bm-cover-title">How to play {miss.rule.title}</p>
                <p>{explain?.how}</p>
                <p className="bm-eg">{explain?.eg}</p>
                <p className="bm-small">Your turn: {miss.why}</p>
                <p className="bm-small">Every card works the same way: a word is on the table, the card tells you how your word has to follow it, and you have {seconds} seconds.</p>
                <button type="button" className="btn" onClick={() => deal(card + 1)}>Got it, next card</button>
              </div>
            )}
          </div>
        )}
      </div>
      <p className="bm-score">
        Card <strong>{Math.min(card + (phase === "idle" ? 0 : 1), ROUND)}</strong> of {ROUND} <span aria-hidden="true">·</span> Score <strong>{score}</strong> <span aria-hidden="true">·</span> Best <strong>{best}</strong>
      </p>
    </div>
  );
}
