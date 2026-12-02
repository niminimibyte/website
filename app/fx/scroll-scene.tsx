"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { useMotionOk } from "./use-motion-ok";

type Props = {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  id?: string;
  as?: "section" | "div";
  /**
   * "through": --p goes 0 → 1 from the moment the element's top enters the bottom of the screen until its bottom leaves the top.
   * "pin": --p goes 0 → 1 while a tall element scrolls past a sticky child (top at screen top to bottom at screen bottom).
   */
  mode?: "through" | "pin";
  /** Called with the progress each frame it changes. */
  onProgress?: (p: number) => void;
  "aria-labelledby"?: string;
  "aria-label"?: string;
};

/** Writes the element's scroll progress into the CSS variable --p, so CSS can animate anything from it. */
export default function ScrollScene({ children, className, style, id, as = "div", mode = "through", onProgress, ...aria }: Props) {
  const ref = useRef<HTMLElement>(null);
  const motionOk = useMotionOk();
  const cb = useRef(onProgress);
  useEffect(() => { cb.current = onProgress; }, [onProgress]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!motionOk) { el.style.setProperty("--p", mode === "pin" ? "1" : "0.5"); el.dataset.still = ""; return; }
    delete el.dataset.still;
    let raf = 0;
    let prev = -1;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = mode === "pin"
        ? Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - vh)))
        : Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
      if (Math.abs(p - prev) < 0.0005) return;
      prev = p;
      el.style.setProperty("--p", p.toFixed(4));
      cb.current?.(p);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); cancelAnimationFrame(raf); };
  }, [motionOk, mode]);

  const Tag = as;
  return (
    <Tag ref={ref as never} id={id} className={className} style={style} {...aria}>
      {children}
    </Tag>
  );
}
