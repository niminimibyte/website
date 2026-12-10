// Emails Nimisha when something goes wrong in the shop, through the same Gmail
// script as the order emails (secret ORDER_ALERT_URL). Each kind of problem sends
// at most one email per hour, so a broken checkout can't flood the inbox.
// Never throws: an alert must not break the request that raised it.
import type { SupabaseClient } from "npm:@supabase/supabase-js@2";

const escAlert = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

export async function sendEmail(subject: string, text: string): Promise<boolean> {
  const alertUrl = Deno.env.get("ORDER_ALERT_URL");
  if (!alertUrl) { console.warn("ORDER_ALERT_URL not set; skipping alert"); return false; }
  const html = `<div style="font-family:system-ui,sans-serif;font-size:15px;line-height:1.5;color:#111;white-space:pre-wrap">${escAlert(text)}</div>`;
  const res = await fetch(alertUrl, {
    method: "POST",
    headers: { "Content-Type": "text/plain" }, // Apps Script reads the raw body
    body: JSON.stringify({ subject, text, html }),
  });
  const reply = res.ok ? await res.text() : "";
  if (!res.ok || reply.trim() !== "sent") throw new Error(`Alert script ${res.status}: ${reply.slice(0, 200)}`);
  return true;
}

/** Sends one alert for `kind`, unless one went out in the last hour. */
export async function alertOnce(db: SupabaseClient, kind: string, subject: string, text: string): Promise<void> {
  try {
    const { data: claimed, error } = await db.rpc("claim_alert", { p_kind: kind, p_minutes: 60 });
    if (error) throw error;
    if (!claimed) return; // already emailed about this within the hour
    await sendEmail(`⚠️ ${subject}`, `${text}\n\nTime: ${new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} IST\nMore of the same problem in the next hour won't send another email.\n\nAdmin: https://noisymoves.com/admin/`);
  } catch (e) {
    console.error("Alert failed", kind, e);
  }
}
