"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { finePointer, pointer, useMotionOk } from "./use-motion-ok";

/**
 * Sets --mx and --my (-1 to 1, where the cursor is relative to this element's centre) so children can drift with
 * the cursor at different depths. Eases toward the cursor so movement feels floaty rather than glued on.
 */
export default function PointerField({ children, className = "", as: Tag = "div" }: { children: ReactNode; className?: string; as?: "div" | "section" }) {
  const ref = useRef<HTMLElement>(null);
  const motionOk = useMotionOk();
  useEffect(() => {
    const el = ref.current;
    if (!el || !motionOk || !finePointer()) return;
    let x = 0, y = 0, raf = 0, visible = true;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(el);
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!visible) return;
      const r = el.getBoundingClientRect();
      const tx = pointer.active ? Math.max(-1, Math.min(1, (pointer.x - (r.left + r.width / 2)) / (r.width / 2))) : 0;
      const ty = pointer.active ? Math.max(-1, Math.min(1, (pointer.y - (r.top + r.height / 2)) / (r.height / 2))) : 0;
      x += (tx - x) * 0.08;
      y += (ty - y) * 0.08;
      el.style.setProperty("--mx", x.toFixed(3));
      el.style.setProperty("--my", y.toFixed(3));
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, [motionOk]);
  return <Tag ref={ref as never} className={className}>{children}</Tag>;
}
