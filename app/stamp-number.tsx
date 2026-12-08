"use client";

import { useEffect, useState } from "react";
import { useMotionOk } from "./fx/use-motion-ok";
import { MAX_BOX } from "./stock";

/** Fired by the box picker with the number currently chosen (or null). */
export const PICK_EVENT = "nm:picked-number";

/**
 * A box number in a handwriting font that keeps changing: every box gets its own. Holds on "?" with reduced motion.
 * With `follow`, it stops rolling and shows the number picked in the box picker on the same page.
 */
export default function StampNumber({ follow = false, max = MAX_BOX }: { follow?: boolean; max?: number }) {
  const motionOk = useMotionOk();
  const [n, setN] = useState<number | null>(null);
  const [picked, setPicked] = useState<number | null>(null);

  useEffect(() => {
    if (!follow) return;
    const on = (e: Event) => setPicked((e as CustomEvent<number | null>).detail);
    window.addEventListener(PICK_EVENT, on);
    return () => window.removeEventListener(PICK_EVENT, on);
  }, [follow]);

  useEffect(() => {
    if (!motionOk || picked !== null) return;
    const roll = () => setN((prev) => {
      let next = prev;
      while (next === prev) next = 1 + Math.floor(Math.random() * max);
      return next;
    });
    roll();
    const t = setInterval(roll, 1800);
    return () => clearInterval(t);
  }, [motionOk, picked, max]);

  const shown = picked ?? n;
  return (
    <span className="stamp-num" aria-hidden="true">
      <span key={shown ?? "q"} className="stamp-num-in">{shown === null ? "?" : String(shown).padStart(2, "0")}</span>
    </span>
  );
}
