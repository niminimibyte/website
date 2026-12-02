"use client";

import { Fragment, useEffect, useRef } from "react";
import { finePointer, pointer, useMotionOk } from "./use-motion-ok";

type Props = {
  text: string;
  as?: "h1" | "h2" | "p" | "span" | "div";
  className?: string;
  /** "swell": letters near the cursor get wider and bolder. "scatter": letters slide away from the cursor and spring back. */
  mode?: "swell" | "scatter";
  /** How far (px) the cursor reaches. */
  reach?: number;
};

/**
 * Text whose letters react to the cursor. Screen readers get the plain sentence; the letter spans are hidden from them.
 * Works with the variable fonts (weight and width axes) so the letters themselves change shape, not just move.
 */
export default function LiveLetters({ text, as = "span", className = "", mode = "swell", reach = 220 }: Props) {
  const ref = useRef<HTMLElement>(null);
  const motionOk = useMotionOk();

  useEffect(() => {
    const el = ref.current;
    if (!el || !motionOk || !finePointer()) return;
    const letters = Array.from(el.querySelectorAll<HTMLElement>("[data-l]"));
    let centers: { x: number; y: number }[] = [];
    let visible = false;
    let raf = 0;
    let last = "";

    const measure = () => {
      centers = letters.map((l) => {
        const r = l.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      });
    };
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!visible) return;
      const key = `${pointer.x},${pointer.y},${pointer.active}`;
      if (key === last) return;
      last = key;
      measure();
      letters.forEach((l, i) => {
        const c = centers[i];
        const dx = c.x - pointer.x;
        const dy = c.y - pointer.y;
        const d = Math.hypot(dx, dy);
        const k = pointer.active ? Math.max(0, 1 - d / reach) : 0;
        const e = k * k * (3 - 2 * k); // smoothstep
        if (mode === "swell") {
          l.style.setProperty("--k", e.toFixed(3));
        } else {
          const push = e * 38;
          const nx = d ? dx / d : 0;
          const ny = d ? dy / d : 0;
          l.style.transform = e ? `translate(${(nx * push).toFixed(1)}px, ${(ny * push).toFixed(1)}px) rotate(${(nx * e * 14).toFixed(1)}deg)` : "";
        }
      });
    };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; last = ""; });
    io.observe(el);
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); io.disconnect(); letters.forEach((l) => { l.style.removeProperty("--k"); l.style.transform = ""; }); };
  }, [motionOk, mode, reach]);

  let n = 0;
  const words = text.split(" ");
  const Tag = as;
  return (
    <Tag ref={ref as never} className={`live live-${mode} ${className}`}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="live-glyphs">
        {words.map((w, wi) => (
          <Fragment key={wi}>
            <span className="live-word">
              {Array.from(w).map((ch) => {
                const i = n++;
                return <span data-l="" className="live-l" style={{ ["--i" as string]: i }} key={i}>{ch}</span>;
              })}
            </span>
            {wi < words.length - 1 ? " " : null}
          </Fragment>
        ))}
      </span>
    </Tag>
  );
}
