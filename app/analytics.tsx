"use client";

import posthog from "posthog-js";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { POSTHOG_KEY, POSTHOG_PROXY, POSTHOG_REGION, analyticsOn, isUntracked } from "@/lib/analytics";

/**
 * Starts PostHog once: page views, clicks, scroll depth, time on page,
 * heatmaps and session recordings. Every typed field is hidden in recordings,
 * and anything marked with the "ph-mask" class (addresses, phone numbers,
 * emails shown on screen) has its text blanked. Admin pages are never tracked.
 */
export default function Analytics() {
  const pathname = usePathname();

  useEffect(() => {
    if (!analyticsOn() || posthog.__loaded) return;
    posthog.init(POSTHOG_KEY, {
      api_host: POSTHOG_PROXY,
      ui_host: POSTHOG_REGION === "eu" ? "https://eu.posthog.com" : "https://us.posthog.com",
      defaults: "2026-08-30",
      capture_pageview: "history_change",
      capture_pageleave: true,
      autocapture: true,
      enable_heatmaps: true,
      capture_dead_clicks: true,
      person_profiles: "identified_only",
      respect_dnt: true,
      // Drop anything sent from an admin page.
      before_send: (event) => (event && isUntracked(window.location.pathname) ? null : event),
      session_recording: {
        maskAllInputs: true,
        maskTextSelector: ".ph-mask",
      },
    });
  }, []);

  // No recording on admin pages; pick it up again when leaving them.
  useEffect(() => {
    if (!analyticsOn() || !posthog.__loaded) return;
    if (isUntracked(pathname)) posthog.stopSessionRecording();
    else if (!posthog.sessionRecordingStarted()) posthog.startSessionRecording();
  }, [pathname]);

  return null;
}
