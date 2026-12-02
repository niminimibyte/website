"use client";

import { useState } from "react";
import ScrollScene from "../fx/scroll-scene";
import { shades } from "../shades";

const lum = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const SORTED = [...shades].sort((a, b) => lum(b[1]) - lum(a[1]));

/**
 * All 25 shades, one screen at a time: scroll and the page walks from the palest blue (Frost) down to Night.
 * Under reduced motion it's simply a grid of all 25.
 */
export default function ShadeWalk() {
  const [i, setI] = useState(0);
  const [name, hex] = SORTED[i];
  const dark = lum(hex) < 0.22;
  return (
    <ScrollScene as="section" mode="pin" className="sw" aria-labelledby="sw-title" onProgress={(p) => setI(Math.min(24, Math.floor(p * 25)))}>
      <div className="sw-stick" style={{ background: hex, color: dark ? "#f3efe4" : "#0e306d" }}>
        <h2 id="sw-title" className="sw-title">All 25 shades</h2>
        <p className="sw-count" aria-hidden="true">{String(i + 1).padStart(2, "0")} / 25</p>
        <p className="sw-name" aria-live="polite" key={name}>{name}</p>
        <p className="sw-hex">{hex}</p>
        <ol className="sw-strip" aria-label="All 25 shades, palest to darkest">
          {SORTED.map(([n, h], j) => (
            <li key={n} style={{ background: h }} data-on={j === i ? "" : undefined} title={n}><span className="sr-only">{n} {h}</span></li>
          ))}
        </ol>
        <p className="sw-hint" aria-hidden="true">Keep scrolling. Your eyes will start to lie.</p>
      </div>
    </ScrollScene>
  );
}
