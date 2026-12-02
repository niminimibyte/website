"use client";

import { useEffect, useState } from "react";

/**
 * Easter egg: hold the button (or the S key) and the page squints at you. A nod to the game's old name, Squint.
 */
export default function Squint() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const zone = document.querySelector(".zone");
    zone?.classList.toggle("squinting", on);
    return () => zone?.classList.remove("squinting");
  }, [on]);
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if ((e.key === "s" || e.key === "S") && !e.repeat && !(e.target as HTMLElement).closest("input, textarea, select")) setOn(true);
    };
    const up = (e: KeyboardEvent) => { if (e.key === "s" || e.key === "S") setOn(false); };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => { window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); };
  }, []);
  return (
    <button
      type="button"
      className="squint-btn"
      aria-pressed={on}
      onPointerDown={() => setOn(true)}
      onPointerUp={() => setOn(false)}
      onPointerLeave={() => setOn(false)}
      onKeyDown={(e) => { if (e.key === " " || e.key === "Enter") setOn(true); }}
      onKeyUp={() => setOn(false)}
    >
      <span className="squint-eye" aria-hidden="true" /> Hold to squint
    </button>
  );
}
