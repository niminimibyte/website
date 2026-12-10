import posthog from "posthog-js";

/**
 * PostHog project key (starts with "phc_"). It's a public, write-only key, made
 * to sit in front-end code. Set NEXT_PUBLIC_POSTHOG_KEY="" at build time to turn tracking off.
 */
export const POSTHOG_KEY = process.env.NEXT_PUBLIC_POSTHOG_KEY ?? "phc_tNCEV3a4BzmJMmZRhTf2WCNQpdHmnv4CKju3hdVnQrTq";

/** "us" or "eu": the region picked when the PostHog account was made. */
export const POSTHOG_REGION: "us" | "eu" = process.env.NEXT_PUBLIC_POSTHOG_REGION === "eu" ? "eu" : "us";

/**
 * Events go to noisymoves.com/ingest/ and worker/index.js forwards them to
 * PostHog, so ad blockers and networks that block third-party trackers don't
 * leave holes in the numbers.
 */
export const POSTHOG_PROXY = "/ingest";

/** Pages that are never tracked or recorded. */
export const UNTRACKED = ["/admin"];

export const isUntracked = (path: string) => UNTRACKED.some((p) => path === p || path.startsWith(p + "/"));

export const analyticsOn = () =>
  !!POSTHOG_KEY && typeof window !== "undefined" && !["localhost", "127.0.0.1"].includes(window.location.hostname);

/** Record a named event (shows up in funnels and trends). Safe to call when analytics is off. */
export function track(event: string, props?: Record<string, unknown>) {
  if (!analyticsOn() || !posthog.__loaded) return;
  posthog.capture(event, props);
}
