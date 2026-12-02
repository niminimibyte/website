"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { finePointer, pointer, useMotionOk } from "../fx/use-motion-ok";

/**
 * A tiny BLURT! game, hosted by the face's eyes: ten words in a row. Each card shows a word and a rule; type a word that fits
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
type Rule = { id: RuleId; title: string; tone: string };
const RULES: Rule[] = [
  { id: "first", title: "First letter", tone: "green" },
  { id: "last", title: "Last letter", tone: "red" },
  { id: "shorter", title: "Shorter", tone: "blue" },
  { id: "longer", title: "Longer", tone: "pink" },
  { id: "rhyme", title: "Rhyme", tone: "yellow" },
  { id: "achoo", title: "ACHOO!", tone: "dark" },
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
  const [seconds, setSeconds] = useState<5 | 7 | 10>(5);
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
  const [results, setResults] = useState<("right" | "wrong")[]>([]);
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
    setResults((r) => [...r, "wrong"]);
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
    setResults((r) => [...r, "right"]);
    setStreak(0);
    setPhase("right");
  };

  const begin = () => {
    setResults([]);
    setScore(0);
    setStreak(0);
    deal(0);
  };

  const pct = Math.max(0, left / seconds);
  const mood = phase === "right" ? "happy" : phase === "wrong" ? "shocked" : phase === "done" ? (score >= 5 ? "happy" : "shocked") : phase === "live" && pct < 0.35 ? "worried" : "calm";
  const inPlay = phase === "live" || phase === "right" || phase === "wrong";

  return (
    <div className={`bg bg-${phase}`} data-mood={mood}>
      <div className="bg-top">
        <ol className="bg-pips" aria-label={`Card ${Math.min(card + (phase === "idle" ? 0 : 1), ROUND)} of ${ROUND}`}>
          {Array.from({ length: ROUND }, (_, i) => (
            <li key={i} data-state={results[i] ?? (i === card && inPlay ? "now" : "todo")} />
          ))}
        </ol>
        <div className="bg-toggle" role="group" aria-label="Timer">
          {([5, 7, 10] as const).map((s) => (
            <button key={s} type="button" aria-pressed={seconds === s} onClick={() => setSeconds(s)} disabled={phase === "live"}>{s} sec</button>
          ))}
        </div>
      </div>

      <div className="bg-stage">
        <Eyes mood={mood} />

        {phase === "idle" && (
          <div className="bg-intro">
            <p className="bg-big">Ready?</p>
            <p>Ten words. Each comes with a rule. Type a word that fits before the bar runs out.</p>
            <button type="button" className="bg-btn" onClick={begin}>Deal me in</button>
          </div>
        )}

        {inPlay && (
          <div className="bg-round" aria-live="polite">
            <p className="bg-label">The word is</p>
            <p className="bg-word" key={word}>{word}</p>
            <p className={`bg-rule t-${rule.tone}`} key={`r${card}`}>
              <span className="bg-rule-name">{rule.title}</span>
              <span className="bg-rule-ask">{ask(rule, word)}</span>
            </p>
            {phase !== "live" && (
              <p className={`bg-stamp ${phase === "right" ? "ok" : "no"}`}>{phase === "right" ? "YES!" : late ? "TOO SLOW!" : "NOPE!"}</p>
            )}
          </div>
        )}

        {phase === "done" && (
          <div className="bg-intro">
            <p className="bg-big"><span>{score}</span>/{ROUND}</p>
            <p>{score >= 8 ? "Proper BLURT! reflexes." : score >= 5 ? "Not bad at all." : "Warm-up round. Go again."}{score > 0 && score >= best ? " That’s your best yet." : ` Your best is ${best}.`}</p>
            <button type="button" className="bg-btn" onClick={begin}>Play again</button>
          </div>
        )}
      </div>

      {inPlay && (
        <form className="bg-say" onSubmit={submit}>
          <input
            ref={input}
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="type your word…"
            aria-label="Your word"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            readOnly={phase !== "live"}
          />
          <button type="submit" disabled={phase !== "live"}>BLURT!</button>
        </form>
      )}

      <div className="bg-timer" aria-hidden="true"><i style={{ ["--p" as string]: phase === "live" ? pct : phase === "idle" || phase === "done" ? 1 : 0 }} /></div>
      <p className="sr-only" aria-live="off">{phase === "live" ? `${Math.ceil(left)} seconds left` : ""}</p>

      {phase === "help" && missedCard && (() => {
        const h = howTo(missedCard.rule, missedCard.word);
        return (
          <div className="bg-cover" role="dialog" aria-label="How to play">
            <button type="button" className="bg-x" aria-label="Close and keep playing" onClick={keepGoing}>×</button>
            <p className="bg-cover-title">Tricky run. Here’s the trick.</p>
            <p>A word is on the table. The rule says how your word has to follow it. Beat the bar.</p>
            <p><strong>{missedCard.rule.title}:</strong> {h.how}</p>
            <p className="bg-eg">{h.eg}</p>
            <div className="bg-cover-actions">
              <button type="button" className="bg-btn" onClick={keepGoing}>Keep playing</button>
              {seconds < 10 && <button type="button" className="bg-link" onClick={() => { setSeconds(seconds === 5 ? 7 : 10); keepGoing(); }}>Give me {seconds === 5 ? 7 : 10} seconds</button>}
            </div>
          </div>
        );
      })()}
    </div>
  );
}

/** The eyes from the BLURT! face, hosting the game: they follow you and react to every answer. */
function Eyes({ mood }: { mood: string }) {
  const ref = useRef<SVGSVGElement>(null);
  const motionOk = useMotionOk();
  useEffect(() => {
    const svg = ref.current;
    if (!svg || !motionOk) return;
    const pupils = Array.from(svg.querySelectorAll<SVGGElement>("[data-pupil]"));
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!finePointer() || !pointer.active) return;
      pupils.forEach((p) => {
        const eye = p.parentElement!.querySelector("circle")!.getBoundingClientRect();
        const dx = pointer.x - (eye.left + eye.width / 2), dy = pointer.y - (eye.top + eye.height / 2);
        const d = Math.hypot(dx, dy) || 1, m = Math.min(9, d / 20);
        p.setAttribute("transform", `translate(${((dx / d) * m).toFixed(1)} ${((dy / d) * m).toFixed(1)})`);
      });
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [motionOk]);
  return (
    <svg ref={ref} className="bg-eyes" data-mood={mood} viewBox="0 0 220 100" aria-hidden="true">
      {[55, 165].map((cx) => (
        <g key={cx}>
          {[-36, -12, 12, 36].map((a) => (
            <line key={a} className="bg-lash" x1={cx + Math.sin((a * Math.PI) / 180) * 36} y1={58 - Math.cos((a * Math.PI) / 180) * 36} x2={cx + Math.sin((a * Math.PI) / 180) * 46} y2={58 - Math.cos((a * Math.PI) / 180) * 46} />
          ))}
          <g className="bg-ball" style={{ transformOrigin: `${cx}px 60px` }}>
            <circle cx={cx} cy={60} r={27} className="bg-white" />
            <g data-pupil="">
              <circle cx={cx} cy={60} r={13} className="bg-iris" />
              <circle cx={cx + 4} cy={56} r={3.5} className="bg-glint" />
            </g>
          </g>
        </g>
      ))}
    </svg>
  );
}
