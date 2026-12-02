"use client";

import { useEffect, useRef, useState } from "react";

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0];

/** Where each odometer wheel sits for a (fractional) count: lower wheels push the next one over as they pass 9. */
function wheels(v: number, places: number) {
  return Array.from({ length: places }, (_, i) => {
    const k = places - 1 - i;
    const unit = 10 ** k;
    if (k === 0) return v % 10;
    const carry = Math.max(0, (v % unit) - (unit - 1));
    return (Math.floor(v / unit) + carry) % 10;
  });
}

/** A three-wheel counter that rolls from 001 up to `to` the first time it scrolls into view. */
export default function EditionDial({ to, duration = 2600 }: { to: number; duration?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [value, setValue] = useState(1);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- no animation for reduced motion, jump straight to the end
      setValue(to);
      setDone(true);
      return;
    }
    let raf = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const step = (t: number) => {
          const p = Math.min(1, (t - start) / duration);
          const eased = 1 - Math.pow(1 - p, 4);
          setValue(1 + (to - 1) * eased);
          if (p < 1) raf = requestAnimationFrame(step);
          else setDone(true);
        };
        raf = requestAnimationFrame(step);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [to, duration]);

  const places = String(to).length < 3 ? 3 : String(to).length;
  return (
    <div ref={ref} className={`dial${done ? " dial-done" : ""}`} role="img" aria-label={`Numbers 1 to ${to}`}>
      {wheels(value, places).map((pos, i) => (
        <span className="dial-wheel" key={i}>
          <span className="dial-strip" style={{ transform: `translateY(${-pos * 1.05}em)` }}>
            {DIGITS.map((d, j) => <span key={j}>{d}</span>)}
          </span>
        </span>
      ))}
    </div>
  );
}
