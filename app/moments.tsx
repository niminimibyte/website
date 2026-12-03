"use client";

import { useEffect, useRef, useState } from "react";
import { useMotionOk } from "./fx/use-motion-ok";

export type Moment = { src: string; alt: string; video?: boolean; poster?: string; tall?: boolean };

/**
 * Five frames of real game nights. They drift slowly; every few seconds one frame
 * swaps for the next moment in the pool. Videos are short, muted loops.
 * With reduced motion the frames hold still and never swap.
 */
const SLOTS = 5;
export default function Moments({ pool }: { pool: Moment[] }) {
  const motionOk = useMotionOk();
  const [shown, setShown] = useState<number[]>(() => Array.from({ length: SLOTS }, (_, i) => i % pool.length));
  const [swapping, setSwapping] = useState(-1);
  const next = useRef(SLOTS % pool.length);
  const box = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = box.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: "100px" });
    io.observe(el); return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!motionOk || !inView || pool.length <= SLOTS) return;
    let last = -1;
    const t = setInterval(() => {
      let slot = Math.floor(Math.random() * SLOTS);
      if (slot === last) slot = (slot + 2) % SLOTS;
      last = slot;
      setSwapping(slot);
      setTimeout(() => {
        setShown((s) => {
          const used = new Set(s);
          let n = next.current, guard = 0;
          while (used.has(n) && guard++ < pool.length) n = (n + 1) % pool.length;
          next.current = (n + 1) % pool.length;
          const c = [...s]; c[slot] = n; return c;
        });
        setSwapping(-1);
      }, 700);
    }, 3200);
    return () => clearInterval(t);
  }, [motionOk, inView, pool.length]);

  return (
    <div ref={box} className={`mo ${motionOk ? "mo-live" : ""}`}>
      {shown.map((idx, slot) => {
        const m = pool[idx];
        return (
          <figure key={slot} className={`mo-f mo-f${slot} ${swapping === slot ? "is-out" : ""}`}>
            <div className="mo-in" key={m.src}>
              {m.video ? (
                inView || !motionOk ? (
                  <video src={m.src} poster={m.poster} muted loop playsInline autoPlay={motionOk} preload="none" aria-label={m.alt} />
                  // eslint-disable-next-line @next/next/no-img-element
                ) : <img src={m.poster} alt={m.alt} />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={m.src} alt={m.alt} loading="lazy" />
              )}
            </div>
          </figure>
        );
      })}
    </div>
  );
}
