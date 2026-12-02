"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/** A row you scroll sideways: swipe, trackpad, shift + wheel, or the arrow buttons. */
export default function Scroller({ label, children, className = "" }: { label: string; children: ReactNode; className?: string }) {
  const row = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  useEffect(() => {
    const el = row.current;
    if (!el) return;
    const update = () => setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => { el.removeEventListener("scroll", update); window.removeEventListener("resize", update); };
  }, []);

  const go = (dir: 1 | -1) => row.current?.scrollBy({ left: dir * row.current.clientWidth * 0.8, behavior: "smooth" });

  return (
    <div className={`scroller ${className}`}>
      <div className="scroller-row" ref={row} tabIndex={0} role="region" aria-label={label}>
        {children}
      </div>
      <div className="scroller-nav">
        <button type="button" onClick={() => go(-1)} disabled={edge.start} aria-label="Scroll back">←</button>
        <button type="button" onClick={() => go(1)} disabled={edge.end} aria-label="Scroll on">→</button>
      </div>
    </div>
  );
}
