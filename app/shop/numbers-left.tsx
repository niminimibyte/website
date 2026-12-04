"use client";

import { useTakenNumbers } from "@/lib/stock";
import { EDITION_SIZE } from "../stock";

/** Live count of launch-edition numbers still free, per game. */
export default function NumbersLeft() {
  const { taken, loading } = useTakenNumbers(["blurt", "blue"]);
  const rows = [
    ["BLURT!", "blurt", EDITION_SIZE - taken.blurt.size],
    ["Fifty Shades of Blue", "blue", EDITION_SIZE - taken.blue.size],
  ] as const;
  return (
    <ul className="left-list" aria-live="polite">
      {rows.map(([name, id, left]) => (
        <li key={id} className={`left-${id}`}>
          <span className="left-name">{name}</span>
          <span className="left-bar"><i style={{ width: `${(left / EDITION_SIZE) * 100}%` }} /></span>
          <strong>{loading ? "…" : left}</strong>
          <span className="left-of">of {EDITION_SIZE} left</span>
        </li>
      ))}
    </ul>
  );
}
