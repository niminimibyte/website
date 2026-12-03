"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useMotionOk } from "./fx/use-motion-ok";

export type Moment = { src: string; alt: string; caption: string; video?: boolean; poster?: string };

const MAX_SLOTS = 5;
const SWAP_MS = 2600;
const FLY_MS = 1000;
const VOLUME = 0.3;
const PLAYS = 2;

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

/** Five frames on wide screens, three on phones. */
function useSlotCount() {
  const [n, setN] = useState(MAX_SLOTS);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 860px)");
    const set = () => setN(mq.matches ? 3 : MAX_SLOTS);
    set(); mq.addEventListener("change", set);
    return () => mq.removeEventListener("change", set);
  }, []);
  return n;
}

/**
 * Polaroid frames of real game nights. Every few seconds one frame flies off and a new
 * moment flies in, cycling through the whole shuffled pool before repeating. A clip plays
 * twice at most before it is swapped out. Clips are silent; tapping one turns its sound on
 * at a low volume. With reduced motion the frames hold still and never swap.
 */
export default function Moments({ pool, className = "" }: { pool: Moment[]; className?: string }) {
  const motionOk = useMotionOk();
  const count = useSlotCount();
  const order = useRef<number[]>(pool.map((_, i) => i));
  const pos = useRef(MAX_SLOTS);
  const [slots, setSlots] = useState<Slot[]>(() =>
    Array.from({ length: MAX_SLOTS }, (_, i) => ({ cur: i % pool.length, prev: null, n: 0, inFrom: DIRS[0], outTo: DIRS[0] })),
  );
  const played = useRef<number[]>(Array(MAX_SLOTS).fill(0));
  const [sound, setSound] = useState(-1);
  const soundRef = useRef(-1);
  const box = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const live = motionOk && inView && pool.length > MAX_SLOTS;

  // Shuffle once on the client, after hydration, so server and client markup match.
  useEffect(() => {
    order.current = deck(pool);
    pos.current = MAX_SLOTS;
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

  const swap = useCallback((slot: number) => {
    played.current[slot] = 0;
    setSlots((s) => {
      const showing = new Set(s.map((x) => x.cur));
      const advance = () => {
        pos.current++;
        if (pos.current >= order.current.length) { order.current = deck(pool); pos.current = 0; }
      };
      let n = order.current[pos.current % order.current.length], guard = 0;
      while (showing.has(n) && guard++ < order.current.length) { advance(); n = order.current[pos.current]; }
      advance();
      const c = [...s];
      c[slot] = { cur: n, prev: s[slot].cur, n: s[slot].n + 1, inFrom: pick(), outTo: pick() };
      return c;
    });
    setTimeout(() => setSlots((s) => s.map((x, i) => (i === slot ? { ...x, prev: null } : x))), FLY_MS);
  }, [pool]);

  // The steady beat: swap a photo, or a clip that has played through at least once.
  const slotsRef = useRef(slots);
  useEffect(() => { slotsRef.current = slots; }, [slots]);
  useEffect(() => {
    if (!live) return;
    let last = -1;
    const t = setInterval(() => {
      const free = Array.from({ length: count }, (_, i) => i).filter((i) => {
        if (i === last || i === soundRef.current) return false;
        const m = pool[slotsRef.current[i].cur];
        return !m.video || played.current[i] >= 1;
      });
      if (!free.length) return;
      const slot = free[Math.floor(Math.random() * free.length)];
      last = slot;
      swap(slot);
    }, SWAP_MS);
    return () => clearInterval(t);
  }, [live, count, pool, swap]);

  const ended = (slot: number) => {
    played.current[slot]++;
    if (live && slot !== soundRef.current && played.current[slot] >= PLAYS) { swap(slot); return false; }
    return true; // play again
  };

  const toggleSound = (slot: number) => {
    const next = soundRef.current === slot ? -1 : slot;
    soundRef.current = next;
    setSound(next);
  };

  const card = (m: Moment, slot: number, key: string, cls: string, fly: Fly, current: boolean) => {
    const on = current && sound === slot;
    return (
      <div key={key} className={`mo-card ${cls}`} style={{ "--fx": fly.x, "--fy": fly.y, "--fr": fly.r } as React.CSSProperties}>
        <div className="mo-in">
          {m.video ? (
            <Clip m={m} play={inView || !motionOk} autoPlay={motionOk} sound={on} onEnded={current ? () => ended(slot) : () => true} />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={m.src} alt={m.alt} loading="lazy" />
          )}
          {m.video && current && (
            <button type="button" className="mo-snd" aria-pressed={on} aria-label={on ? "Turn sound off" : "Play with sound"} onClick={() => toggleSound(slot)} />
          )}
        </div>
        <figcaption>{m.caption}</figcaption>
      </div>
    );
  };

  return (
    <div ref={box} className={`mo ${motionOk ? "mo-live" : ""} ${className}`}>
      {slots.slice(0, count).map((s, slot) => (
        <figure key={slot} className={`mo-f mo-f${slot}`}>
          {s.prev !== null && card(pool[s.prev], slot, `p${s.n}`, "is-leaving", s.outTo, false)}
          {card(pool[s.cur], slot, `c${s.n}`, s.n ? "is-entering" : "", s.inFrom, true)}
        </figure>
      ))}
    </div>
  );
}

function Clip({ m, play, autoPlay, sound, onEnded }: { m: Moment; play: boolean; autoPlay: boolean; sound: boolean; onEnded: () => boolean }) {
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
  return (
    <video
      ref={ref} src={m.src} poster={m.poster} muted playsInline autoPlay={autoPlay} preload="metadata" aria-label={m.alt}
      onEnded={(e) => { if (onEnded()) { e.currentTarget.currentTime = 0; e.currentTarget.play().catch(() => {}); } }}
    />
  );
}
