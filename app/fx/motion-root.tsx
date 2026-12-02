"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { shades } from "../shades";

const WORDS = ["BANANA!", "MONSOON!", "AUNTY!", "PENGUIN!", "DOSA!", "UNICORN!", "KETCHUP!", "ACHOO!", "PIZZA!", "TRAFFIC!", "SCOOTER!", "BALLOON!"];

/**
 * Site-wide motion, mounted once in the shell:
 * - reveals: anything with data-reveal gets .is-in when it scrolls into view (CSS does the rest)
 * - header: tucks away while you scroll down, comes back when you scroll up
 * - easter eggs: type "blurt" or "blue" anywhere (the footer says so)
 */
export default function MotionRoot() {
  const pathname = usePathname();

  // Reveal on scroll. Re-run on every page change, since the new page brings new elements.
  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]:not(.is-in)"));
    if (reduce || !("IntersectionObserver" in window)) { els.forEach((e) => e.classList.add("is-in")); return; }
    document.documentElement.classList.add("reveal-ready");
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } }),
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [pathname]);

  // Header tuck.
  useEffect(() => {
    const header = document.querySelector<HTMLElement>(".site-header");
    if (!header) return;
    let lastY = window.scrollY;
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      header.classList.toggle("scrolled", y > 8);
      if (Math.abs(y - lastY) > 6) {
        header.classList.toggle("tucked", y > lastY && y > 240);
        lastY = y;
      }
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); cancelAnimationFrame(raf); };
  }, []);

  // Easter eggs: type a word anywhere (not inside a form field).
  useEffect(() => {
    let typed = "";
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, select, [contenteditable]") || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key.length !== 1) return;
      typed = (typed + e.key.toLowerCase()).slice(-8);
      if (typed.endsWith("blurt")) { typed = ""; blurtBurst(); }
      else if (typed.endsWith("blue")) { typed = ""; blueWash(); }
    };
    window.addEventListener("keydown", onKey);
    console.log(
      "%cNoisy Moves%c\nNosy, aren't you. Try typing “blurt” or “blue” anywhere on the page.",
      "font: 700 28px sans-serif;", "font: 14px sans-serif;",
    );
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return null;
}

/** Speech bubbles full of random words pop up all over the screen. */
export function blurtBurst() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const layer = document.createElement("div");
  layer.className = "egg-layer";
  layer.setAttribute("aria-hidden", "true");
  for (let i = 0; i < 9; i++) {
    const b = document.createElement("span");
    b.className = "egg-bubble";
    b.textContent = WORDS[Math.floor(Math.random() * WORDS.length)];
    b.style.left = `${8 + Math.random() * 76}%`;
    b.style.top = `${12 + Math.random() * 70}%`;
    b.style.setProperty("--d", `${i * 70}ms`);
    b.style.setProperty("--r", `${(Math.random() * 24 - 12).toFixed(1)}deg`);
    layer.appendChild(b);
  }
  document.body.appendChild(layer);
  setTimeout(() => layer.remove(), 2600);
}

/** The whole screen washes through all 25 blues, light to dark, then clears. */
export function blueWash() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const layer = document.createElement("div");
  layer.className = "egg-layer egg-wash";
  layer.setAttribute("aria-hidden", "true");
  const sorted = [...shades].sort((a, b) => lum(b[1]) - lum(a[1]));
  sorted.forEach(([name, hex], i) => {
    const s = document.createElement("span");
    s.style.background = hex;
    s.style.setProperty("--d", `${i * 28}ms`);
    s.dataset.name = name;
    layer.appendChild(s);
  });
  document.body.appendChild(layer);
  setTimeout(() => layer.remove(), 2400);
}

const lum = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return 0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255);
};
