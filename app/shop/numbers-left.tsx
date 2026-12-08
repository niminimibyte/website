"use client";

import { useTakenNumbers } from "@/lib/stock";
import { BOX_COUNTS } from "../stock";

/** Live count of launch-edition numbers still free, per game. */
export default function NumbersLeft() {
  const { taken, loading } = useTakenNumbers(["blurt", "blue"]);
  const rows = [
    ["BLURT!", "blurt", BOX_COUNTS.blurt - taken.blurt.size],
    ["Fifty Shades of Blue", "blue", BOX_COUNTS.blue - taken.blue.size],
  ] as const;
  return (
    <ul className="left-list" aria-live="polite">
      {rows.map(([name, id, left]) => (
        <li key={id} className={`left-${id}`}>
          <span className="left-name">{name}</span>
          <span className="left-bar"><i style={{ width: `${(left / BOX_COUNTS[id]) * 100}%` }} /></span>
          <strong>{loading ? "…" : left}</strong>
          <span className="left-of">of {BOX_COUNTS[id]} left</span>
        </li>
      ))}
    </ul>
  );
}
