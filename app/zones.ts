/** Which brand a page belongs to. Everything else is the neutral Noisy Moves house. */
export type Zone = "house" | "blurt" | "blue";

export function zoneFor(pathname: string): Zone {
  const p = pathname.replace(/\/+$/, "") || "/";
  if (p === "/blurt" || p === "/shop/blurt") return "blurt";
  if (p === "/fifty-shades-of-blue" || p === "/shop/fifty-shades-of-blue") return "blue";
  return "house";
}
