"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useMotionOk } from "./use-motion-ok";

/**
 * Turns vertical scrolling into sideways movement: the section pins to the screen and its track slides left
 * as you scroll down. On phones, or with reduced motion, the track is just swipeable.
 */
export default function HScroll({ children, className = "", label }: { children: ReactNode; className?: string; label?: string }) {
  const outer = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const motionOk = useMotionOk();

  useEffect(() => {
    const o = outer.current, t = track.current;
    if (!o || !t) return;
    const wide = matchMedia("(min-width: 900px)");
    let raf = 0, dist = 0, on = false;
    const layout = () => {
      on = motionOk && wide.matches;
      o.classList.toggle("hs-on", on);
      if (!on) { o.style.height = ""; t.style.transform = ""; return; }
      dist = Math.max(0, t.scrollWidth - t.clientWidth);
      o.style.height = `${window.innerHeight + dist}px`;
      update();
    };
    const update = () => {
      raf = 0;
      if (!on) return;
      const r = o.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - window.innerHeight)));
      t.style.transform = `translate3d(${(-p * dist).toFixed(1)}px, 0, 0)`;
      o.style.setProperty("--p", p.toFixed(4));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    layout();
    const ro = new ResizeObserver(layout);
    ro.observe(t);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", layout);
    wide.addEventListener("change", layout);
    return () => { ro.disconnect(); window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", layout); wide.removeEventListener("change", layout); cancelAnimationFrame(raf); };
  }, [motionOk]);

  return (
    <div ref={outer} className={`hs ${className}`}>
      <div className="hs-stick">
        <div ref={track} className="hs-track" role="group" aria-label={label}>
          {children}
        </div>
        <div className="hs-bar" aria-hidden="true"><i /></div>
      </div>
    </div>
  );
}
