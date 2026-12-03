"use client";

import { useEffect, useRef, useState } from "react";
import { useMotionOk } from "./fx/use-motion-ok";

export type Moment = { src: string; alt: string; video?: boolean; poster?: string };

const SLOTS = 5;
const SWAP_MS = 2300;
const FLY_MS = 1000;
const VOLUME = 0.3;

/** Shuffles the pool and interleaves clips with photos so the wall keeps alternating. */
function deck(pool: Moment[]) {
  const shuffle = (a: number[]) => {
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };
  const vids = shuffle(pool.flatMap((m, i) => (m.video ? [i] : [])));
  const pics = shuffle(pool.flatMap((m, i) => (m.video ? [] : [i])));
  const out: number[] = [];
  while (vids.length || pics.length) {
    if (vids.length) out.push(vids.pop()!);
    if (pics.length) out.push(pics.pop()!);
  }
  return out;
}

type Fly = { x: string; y: string; r: string };
const DIRS: Fly[] = [
  { x: "-130%", y: "-20%", r: "-14deg" },
  { x: "130%", y: "-10%", r: "12deg" },
  { x: "20%", y: "-140%", r: "9deg" },
  { x: "-15%", y: "150%", r: "-10deg" },
  { x: "120%", y: "120%", r: "16deg" },
  { x: "-120%", y: "110%", r: "-16deg" },
];
const pick = () => DIRS[Math.floor(Math.random() * DIRS.length)];

type Slot = { cur: number; prev: number | null; n: number; inFrom: Fly; outTo: Fly };

/**
 * Five frames of real game nights. Every couple of seconds one frame flies off the page
 * and a new moment flies in, cycling through the whole shuffled pool before repeating.
 * Clips play silently; tapping one turns its sound on at a low volume.
 * With reduced motion the frames hold still and never swap.
 */
export default function Moments({ pool }: { pool: Moment[] }) {
  const motionOk = useMotionOk();
  const order = useRef<number[]>(pool.map((_, i) => i));
  const pos = useRef(SLOTS);
  const [slots, setSlots] = useState<Slot[]>(() =>
    Array.from({ length: SLOTS }, (_, i) => ({ cur: i % pool.length, prev: null, n: 0, inFrom: DIRS[0], outTo: DIRS[0] })),
  );
  const [sound, setSound] = useState(-1);
  const soundRef = useRef(-1);
  const box = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  // Shuffle once on the client, after hydration, so server and client markup match.
  useEffect(() => {
    order.current = deck(pool);
    pos.current = SLOTS;
    setSlots((s) => s.map((x, i) => ({ ...x, cur: order.current[i % order.current.length] })));
  }, [pool]);

  useEffect(() => {
    const el = box.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: "100px" });
    io.observe(el); return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!inView && soundRef.current >= 0) { soundRef.current = -1; setSound(-1); }
  }, [inView]);

  useEffect(() => {
    if (!motionOk || !inView || pool.length <= SLOTS) return;
    let last = -1;
    const t = setInterval(() => {
      const free = Array.from({ length: SLOTS }, (_, i) => i).filter((i) => i !== last && i !== soundRef.current);
      const slot = free[Math.floor(Math.random() * free.length)];
      last = slot;
      setSlots((s) => {
        const showing = new Set(s.map((x) => x.cur));
        let n = order.current[pos.current % order.current.length], guard = 0;
        while (showing.has(n) && guard++ < order.current.length) {
          pos.current++;
          if (pos.current >= order.current.length) { order.current = deck(pool); pos.current = 0; }
          n = order.current[pos.current];
        }
        pos.current++;
        if (pos.current >= order.current.length) { order.current = deck(pool); pos.current = 0; }
        const c = [...s];
        c[slot] = { cur: n, prev: s[slot].cur, n: s[slot].n + 1, inFrom: pick(), outTo: pick() };
        return c;
      });
      setTimeout(() => setSlots((s) => s.map((x, i) => (i === slot ? { ...x, prev: null } : x))), FLY_MS);
    }, SWAP_MS);
    return () => clearInterval(t);
  }, [motionOk, inView, pool]);

  const toggleSound = (slot: number) => {
    const next = soundRef.current === slot ? -1 : slot;
    soundRef.current = next;
    setSound(next);
  };

  const card = (m: Moment, slot: number, key: string, cls: string, fly: Fly, live: boolean) => {
    const on = live && sound === slot;
    return (
      <div key={key} className={`mo-card ${cls}`} style={{ "--fx": fly.x, "--fy": fly.y, "--fr": fly.r } as React.CSSProperties}>
        <div className="mo-in">
          {m.video ? (
            <Clip m={m} play={inView || !motionOk} autoPlay={motionOk} sound={on} />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={m.src} alt={m.alt} loading="lazy" />
          )}
        </div>
        {m.video && live && (
          <button type="button" className="mo-snd" aria-pressed={on} aria-label={on ? "Turn sound off" : "Play with sound"} onClick={() => toggleSound(slot)}>
            <span aria-hidden="true">{on ? "Sound on" : "Tap for sound"}</span>
          </button>
        )}
      </div>
    );
  };

  return (
    <div ref={box} className={`mo ${motionOk ? "mo-live" : ""}`}>
      {slots.map((s, slot) => (
        <figure key={slot} className={`mo-f mo-f${slot}`}>
          {s.prev !== null && card(pool[s.prev], slot, `p${s.n}`, "is-leaving", s.outTo, false)}
          {card(pool[s.cur], slot, `c${s.n}`, s.n ? "is-entering" : "", s.inFrom, true)}
        </figure>
      ))}
    </div>
  );
}

function Clip({ m, play, autoPlay, sound }: { m: Moment; play: boolean; autoPlay: boolean; sound: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current; if (!v) return;
    v.muted = !sound;
    v.volume = VOLUME;
    if (sound) { v.currentTime = 0; v.play().catch(() => {}); }
  }, [sound]);
  if (!play) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={m.poster} alt={m.alt} />;
  }
  return <video ref={ref} src={m.src} poster={m.poster} muted loop playsInline autoPlay={autoPlay} preload="metadata" aria-label={m.alt} />;
}
