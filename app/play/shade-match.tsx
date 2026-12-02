"use client";

import { useEffect, useState } from "react";
import { shades } from "../shades";

/**
 * Match the blue. One circle shows a shade from the deck; tune the other with two dials until
 * you think they're the same, then lock it in. The circles slide together into the pair mark
 * and you see how close you got. Five blues a round.
 */

const ROUNDS = 5;
const L_MAX = 0.9, L_MIN = 0.3;   // the deck runs from about 0.33 to 0.87 lightness
const H_MIN = 205, H_MAX = 265;    // and from teal-ish to indigo-ish hues

type Lch = { L: number; C: number; H: number };
type Phase = "tune" | "locked" | "done";

const lin = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
function hexToLch(hex: string): Lch {
  const [r, g, b] = [1, 3, 5].map((i) => lin(parseInt(hex.slice(i, i + 2), 16) / 255));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return { L, C: Math.hypot(A, B), H: ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360 };
}
const css = ({ L, C, H }: Lch) => `oklch(${L.toFixed(3)} ${C.toFixed(3)} ${H.toFixed(1)})`;
const lab = ({ L, C, H }: Lch) => [L, C * Math.cos((H * Math.PI) / 180), C * Math.sin((H * Math.PI) / 180)];
const closeness = (a: Lch, b: Lch) => {
  const [x, y] = [lab(a), lab(b)];
  return Math.max(0, Math.round(100 - Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]) * 300));
};
const verdict = (pct: number) =>
  pct >= 95 ? "Sharp eyes." : pct >= 85 ? "Very close." : pct >= 70 ? "Same family, different shade." : "Your eyes lied to you.";

// Dial positions (0 to 100) <-> colour.
const toL = (v: number) => L_MAX - (v / 100) * (L_MAX - L_MIN);
const toH = (v: number) => H_MIN + (v / 100) * (H_MAX - H_MIN);

function newTarget(prev?: string) {
  let pick = shades[Math.floor(Math.random() * shades.length)];
  while (pick[0] === prev) pick = shades[Math.floor(Math.random() * shades.length)];
  const t = hexToLch(pick[1]);
  // Start the dials somewhere clearly wrong.
  let dl = 50, dh = 50;
  for (let i = 0; i < 50; i++) {
    dl = Math.round(Math.random() * 100);
    dh = Math.round(Math.random() * 100);
    if (closeness(t, { L: toL(dl), C: t.C, H: toH(dh) }) < 60) break;
  }
  return { name: pick[0], target: t, dl, dh };
}

export default function ShadeMatch() {
  const [round, setRound] = useState(0);
  const [game, setGame] = useState<ReturnType<typeof newTarget> | null>(null);
  const [dl, setDl] = useState(50);
  const [dh, setDh] = useState(50);
  const [phase, setPhase] = useState<Phase>("tune");
  const [scores, setScores] = useState<number[]>([]);
  const [best, setBest] = useState(0);

  // Pick the first blue on the client only, so the server and browser agree on the first render.
  useEffect(() => {
    const g = newTarget();
    /* eslint-disable react-hooks/set-state-in-effect -- first blue is picked after mount */
    setGame(g); setDl(g.dl); setDh(g.dh);
    setBest(Number(localStorage.getItem("nm-shade-match-best") ?? 0));
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  const mine: Lch | null = game ? { L: toL(dl), C: game.target.C, H: toH(dh) } : null;
  const pct = game && mine ? closeness(game.target, mine) : 0;
  const avg = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;

  const lock = () => {
    if (phase !== "tune") return;
    setScores((s) => [...s, pct]);
    setPhase("locked");
  };

  const next = () => {
    if (round + 1 >= ROUNDS) {
      if (avg > best) { localStorage.setItem("nm-shade-match-best", String(avg)); setBest(avg); }
      setPhase("done");
      return;
    }
    const g = newTarget(game?.name);
    setGame(g); setDl(g.dl); setDh(g.dh);
    setRound((r) => r + 1);
    setPhase("tune");
  };

  const again = () => {
    const g = newTarget(game?.name);
    setGame(g); setDl(g.dl); setDh(g.dh);
    setRound(0); setScores([]); setPhase("tune");
  };

  return (
    <div className={`sm sm-${phase}`}>
      <div className="sm-head">
        <p className="sm-count">{phase === "done" ? "Round over" : `Blue ${round + 1} of ${ROUNDS}`}</p>
        <ol className="sm-pips" aria-hidden="true">
          {Array.from({ length: ROUNDS }, (_, i) => <li key={i} data-on={i < scores.length ? "" : undefined} />)}
        </ol>
      </div>

      <div className="sm-stage" aria-hidden="true">
        <span className="sm-ring sm-ring-dots" />
        <span className="sm-ring" />
        <span className="sm-dot sm-target" style={{ background: game ? css(game.target) : "transparent" }} />
        <span className="sm-dot sm-mine" style={{ background: mine ? css(mine) : "transparent" }} />
        <span className="sm-tag sm-tag-a">The blue</span>
        <span className="sm-tag sm-tag-b">Yours</span>
      </div>

      <div className="sm-say" aria-live="polite">
        {phase === "tune" && <p>Tune the right circle until it matches the left.</p>}
        {phase === "locked" && game && (
          <p key={`r${round}`} className="sm-result"><strong>{pct}%</strong> {verdict(pct)} <span>It was {game.name}.</span></p>
        )}
        {phase === "done" && (
          <p className="sm-result"><strong>{avg}%</strong> average over {ROUNDS} blues. <span>{avg >= best && avg > 0 ? "Your best yet." : `Your best is ${best}%.`}</span></p>
        )}
      </div>

      {phase === "tune" ? (
        <div className="sm-dials">
          <label className="sm-dial">
            <span className="sm-dial-ends"><span>Light</span><span>Deep</span></span>
            <input type="range" min={0} max={100} value={dl} onChange={(e) => setDl(+e.target.value)} aria-label="Lightness: light to deep" />
          </label>
          <label className="sm-dial">
            <span className="sm-dial-ends"><span>Teal</span><span>Indigo</span></span>
            <input type="range" min={0} max={100} value={dh} onChange={(e) => setDh(+e.target.value)} aria-label="Hue: teal to indigo" />
          </label>
          <button type="button" className="fw-btn" onClick={lock}>Lock it in</button>
        </div>
      ) : (
        <div className="sm-dials sm-dials-after">
          {phase === "locked"
            ? <button type="button" className="fw-btn" onClick={next}>{round + 1 >= ROUNDS ? "See your score" : "Next blue"}</button>
            : <button type="button" className="fw-btn" onClick={again}>Play again</button>}
        </div>
      )}
    </div>
  );
}
