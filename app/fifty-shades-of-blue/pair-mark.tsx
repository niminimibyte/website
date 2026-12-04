"use client";

import { useEffect, useRef, useState } from "react";
import { finePointer, pointer, useMotionOk } from "../fx/use-motion-ok";

/**
 * The mark from the Fifty Shades of Blue card back: a dotted ring, two gold rings, and two
 * overlapping circles. The circles are the pair. One of them follows your cursor; bring it
 * home and it snaps into place, like laying down a pair. On touch screens it drifts and
 * finds its way back by itself.
 */

const C = 200;          // centre of the 400 x 400 drawing
const R = 44;           // radius of each pair circle
const GAP = 24;         // how far each circle sits above / below the centre in the card's mark
const REACH = 92;       // how far the loose circle may wander
const SNAP = 26;        // within this distance it snaps home

export default function PairMark({ className = "" }: { className?: string }) {
  const svg = useRef<SVGSVGElement>(null);
  const motionOk = useMotionOk();
  const [paired, setPaired] = useState(true);

  useEffect(() => {
    const s = svg.current;
    if (!s || !motionOk) return;
    const moving = Array.from(s.querySelectorAll<SVGCircleElement>("[data-loose]"));
    let raf = 0, x = 0, y = 0, was = true;
    const t0 = performance.now();
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const r = s.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      let tx: number, ty: number;
      if (finePointer() && pointer.active) {
        // Cursor position in drawing units, relative to where the loose circle lives.
        tx = ((pointer.x - r.left) / r.width) * 400 - C;
        ty = ((pointer.y - r.top) / r.height) * 400 - (C - GAP);
      } else {
        // No cursor: wander away, then come home, on a slow loop.
        const t = (now - t0) / 1000;
        const away = Math.max(0, Math.sin(t * 0.55));
        tx = Math.cos(t * 0.9) * REACH * away;
        ty = Math.sin(t * 1.3) * REACH * 0.8 * away;
      }
      const d = Math.hypot(tx, ty);
      if (d > 420) { tx = 0; ty = 0; } // cursor is far off: rest in the mark
      else if (d > REACH) { tx *= REACH / d; ty *= REACH / d; }
      const home = Math.hypot(tx, ty) < SNAP;
      if (home) { tx = 0; ty = 0; }
      x += (tx - x) * (home ? 0.22 : 0.1);
      y += (ty - y) * (home ? 0.22 : 0.1);
      const tf = `translate(${x.toFixed(2)} ${y.toFixed(2)})`;
      moving.forEach((m) => m.setAttribute("transform", tf));
      const isHome = Math.hypot(x, y) < 1.5;
      if (isHome !== was) { was = isHome; setPaired(isHome); }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [motionOk]);

  return (
    <figure className={`pm ${paired ? "is-paired" : ""} ${className}`}>
      <svg ref={svg} viewBox="0 0 400 400" aria-hidden="true">
        <defs>
          <clipPath id="pm-lens"><circle cx={C} cy={C + GAP} r={R} /></clipPath>
        </defs>
        <g className="pm-dots"><circle cx={C} cy={C} r={182} /></g>
        <circle className="pm-ring" cx={C} cy={C} r={160} />
        <circle className="pm-ring" cx={C} cy={C} r={136} />
        <circle className="pm-fixed" cx={C} cy={C + GAP} r={R} />
        <circle data-loose="" className="pm-loose" cx={C} cy={C - GAP} r={R} />
        {/* where the loose circle overlaps the fixed one: the lens of the mark */}
        <g clipPath="url(#pm-lens)"><circle data-loose="" className="pm-lens" cx={C} cy={C - GAP} r={R} /></g>
      </svg>
      <figcaption className="pm-cap" aria-live="polite">{paired ? "A pair." : "Bring it home."}</figcaption>
    </figure>
  );
}
