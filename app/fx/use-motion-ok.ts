"use client";

import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";
const subscribe = (cb: () => void) => {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

/** False when the visitor asked their system for reduced motion. Every moving part checks this first. */
export function useMotionOk() {
  return useSyncExternalStore(subscribe, () => !window.matchMedia(QUERY).matches, () => false);
}

/** True on devices with a real pointer (mouse or trackpad), where cursor effects make sense. */
export const finePointer = () => typeof window !== "undefined" && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

/** Shared pointer position, so many effects can read one listener. */
export const pointer = { x: -9999, y: -9999, active: false };
if (typeof window !== "undefined") {
  window.addEventListener("pointermove", (e) => { pointer.x = e.clientX; pointer.y = e.clientY; pointer.active = true; }, { passive: true });
  document.addEventListener("pointerleave", () => { pointer.active = false; });
}
