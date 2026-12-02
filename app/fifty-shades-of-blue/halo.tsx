"use client";

import { useEffect, useId, useRef } from "react";
import { finePointer, pointer, useMotionOk } from "../fx/use-motion-ok";

/**
 * The Halo from the 50 Shades of Blue card back, drawn as gold line art.
 * It turns slowly as you scroll (CSS reads --p from the parent ScrollScene), and a brighter
 * foil glint follows your cursor across the lines.
 */
export default function Halo({ className = "" }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  const glint = useRef<SVGRadialGradientElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const motionOk = useMotionOk();

  useEffect(() => {
    const g = glint.current, s = svg.current;
    if (!g || !s || !motionOk || !finePointer()) return;
    let raf = 0, x = 200, y = 200;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const r = s.getBoundingClientRect();
      const tx = ((pointer.x - r.left) / r.width) * 400;
      const ty = ((pointer.y - r.top) / r.height) * 400;
      x += (tx - x) * 0.12; y += (ty - y) * 0.12;
      g.setAttribute("cx", x.toFixed(1));
      g.setAttribute("cy", y.toFixed(1));
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [motionOk]);

  const text = "FIFTY SHADES OF BLUE · FIFTY SHADES OF BLUE · ";
  const art = (
    <>
      <g className="halo-spin">
        <circle cx="200" cy="200" r="118" />
        <circle cx="200" cy="200" r="86" />
        <circle cx="200" cy="200" r="128" className="halo-dots" />
        <text className="halo-text"><textPath href={`#${id}-c`} startOffset="0">{text}</textPath></text>
      </g>
      <g className="halo-star">
        <path d="M200 0 V400 M0 200 H400" className="halo-hair" />
        <path d="M200 30 C206 120 214 150 236 164 M200 30 C194 120 186 150 164 164" />
        <path d="M200 370 C206 280 214 250 236 236 M200 370 C194 280 186 250 164 236" />
        <path d="M30 200 C120 206 150 214 164 236 M30 200 C120 194 150 186 164 164" />
        <path d="M370 200 C280 206 250 214 236 236 M370 200 C280 194 250 186 236 164" />
      </g>
      <g className="halo-rings">
        <circle cx="188" cy="200" r="26" />
        <circle cx="212" cy="200" r="26" />
      </g>
    </>
  );

  return (
    <svg ref={svg} className={`halo ${className}`} viewBox="0 0 400 400" aria-hidden="true">
      <defs>
        <path id={`${id}-c`} d="M200 200 m-104 0 a104 104 0 1 1 208 0 a104 104 0 1 1 -208 0" />
        <radialGradient ref={glint} id={`${id}-g`} gradientUnits="userSpaceOnUse" cx="200" cy="200" r="90">
          <stop offset="0" stopColor="#fff" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <mask id={`${id}-m`}><rect width="400" height="400" fill={`url(#${id}-g)`} /></mask>
      </defs>
      <g className="halo-base">{art}</g>
      <g className="halo-bright" mask={`url(#${id}-m)`}>{art}</g>
    </svg>
  );
}
