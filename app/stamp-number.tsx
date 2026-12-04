"use client";

import { useEffect, useState } from "react";
import { useMotionOk } from "./fx/use-motion-ok";
import { EDITION_SIZE } from "./stock";

/** A hand-written box number that keeps changing: every box gets its own. Holds on "?" with reduced motion. */
export default function StampNumber() {
  const motionOk = useMotionOk();
  const [n, setN] = useState<number | null>(null);
  useEffect(() => {
    if (!motionOk) return;
    const roll = () => setN((prev) => {
      let next = prev;
      while (next === prev) next = 1 + Math.floor(Math.random() * EDITION_SIZE);
      return next;
    });
    roll();
    const t = setInterval(roll, 1800);
    return () => clearInterval(t);
  }, [motionOk]);
  return (
    <span className="stamp-num" aria-hidden="true">
      <span key={n ?? "q"} className="stamp-num-in">{n === null ? "?" : String(n).padStart(2, "0")}</span>
    </span>
  );
}
