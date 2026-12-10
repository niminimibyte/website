// POST { kind, message, detail? } from the shop's checkout when a payment can't
// start or finish because of an error on our side (never for a buyer's own
// mistake, like a taken number). Emails Nimisha, at most once an hour per kind.
import { adminClient, cors, json } from "../_shared/common.ts";
import { alertOnce } from "../_shared/alert.ts";

const KINDS: Record<string, string> = {
  checkout_unreachable: "A buyer's browser couldn't reach the payment server",
  checkout_error: "The payment server answered with an error",
  razorpay_load: "Razorpay's payment window didn't load",
  razorpay_open: "Razorpay's payment window didn't open",
  confirm_failed: "A payment went through but the order couldn't be confirmed",
  test: "Test alert from Claude (nothing is wrong, you can ignore this)",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(req) });
  if (req.method !== "POST") return json(req, { error: "Method not allowed" }, 405);
  let body: { kind?: string; message?: string; detail?: string; page?: string };
  try { body = await req.json(); } catch { return json(req, { error: "Bad request" }, 400); }
  const kind = String(body.kind ?? "");
  if (!KINDS[kind]) return json(req, { error: "Unknown kind" }, 400);

  const clip = (s: unknown, n: number) => String(s ?? "").slice(0, n);
  const text = [
    `${KINDS[kind]}.`,
    "",
    `What the buyer saw: ${clip(body.message, 300) || "(nothing recorded)"}`,
    body.detail ? `Technical detail: ${clip(body.detail, 500)}` : null,
    `Page: ${clip(body.page, 200) || "checkout"}`,
    `Browser: ${clip(req.headers.get("user-agent"), 200)}`,
    "",
    "If this keeps happening, try a payment yourself and tell Claude what you see.",
  ].filter((l) => l !== null).join("\n");
  await alertOnce(adminClient(), `client:${kind}`, `Checkout problem on noisymoves.com: ${KINDS[kind]}`, text);
  return json(req, { ok: true });
});
