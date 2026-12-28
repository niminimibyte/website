"use client";

import { anonKey, functionsUrl, supabase } from "./supabase";
import type { Game } from "./stock";

/**
 * One line = one copy. product = the slug from app/products.ts.
 * For several copies send several lines. Use "any" to let us pick a random free number.
 */
export type CartLine = { product: string; numbers: Partial<Record<Game, number | "any">> };
export type Assigned = { product: string; numbers: Partial<Record<Game, number>> }[];
export type Customer = {
  name: string; email: string; phone: string;
  address_line1: string; address_line2?: string; city: string; state: string; pincode: string;
  heard_from: string; heard_from_detail?: string;
};

export type CheckoutResult =
  | { ok: true; status: "paid" | "already_paid" | "needs_refund"; orderNumber: number; assigned: Assigned }
  | { ok: false; error: string; taken?: string[]; soldOut?: Game; cancelled?: boolean };

type RazorpayResponse = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };
type RazorpayInstance = { open: () => void; on: (event: string, cb: (r: unknown) => void) => void };
declare global { interface Window { Razorpay?: new (opts: Record<string, unknown>) => RazorpayInstance } }

function loadRazorpay(): Promise<void> {
  if (window.Razorpay) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve();
    s.onerror = () => reject(new Error("Couldn't load the payment window. Check your connection."));
    document.body.appendChild(s);
  });
}

async function post(name: string, body: unknown) {
  const { data } = await supabase().auth.getSession();
  let res: Response;
  try {
    res = await fetch(functionsUrl(name), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: anonKey,
        ...(data.session ? { Authorization: `Bearer ${data.session.access_token}` } : {}),
      },
      body: JSON.stringify(body),
    });
  } catch (e) {
    // The request never got an answer the browser could read: offline, blocked, or the
    // server answered without CORS headers (for example the function failed to start).
    console.error(`[checkout] ${name} request failed`, e);
    return { ok: false, status: 0, data: { error: "We couldn't reach our payment server. Please check your connection and try again." } };
  }
  const json = await res.json().catch(() => ({}));
  if (!res.ok) console.error(`[checkout] ${name} answered ${res.status}`, json);
  return { ok: res.ok, status: res.status, data: json };
}

type IssueKind = "checkout_unreachable" | "checkout_error" | "razorpay_load" | "razorpay_open" | "confirm_failed";

/** Tells Nimisha (by email, at most once an hour per kind) that checkout failed on our side. Never throws. */
function report(kind: IssueKind, message: string, detail?: unknown) {
  try {
    fetch(functionsUrl("report-issue"), {
      method: "POST",
      keepalive: true,
      headers: { "Content-Type": "application/json", apikey: anonKey },
      body: JSON.stringify({ kind, message, detail: detail === undefined ? undefined : String(detail), page: location.pathname }),
    }).catch(() => { /* nothing more we can do */ });
  } catch { /* nothing more we can do */ }
}

/** Holds the numbers, opens Razorpay, and confirms the payment. */
export async function checkout(
  items: CartLine[], customer: Customer, hooks: { onOpen?: () => void; onPaid?: () => void } = {},
): Promise<CheckoutResult> {
  const start = await post("checkout", { items, customer });
  if (!start.ok) {
    const error = start.data.error ?? start.data.message ?? `Checkout failed (error ${start.status}). Please try again.`;
    // Only problems on our side: a taken number or a typo isn't worth an email.
    if (start.status === 0) report("checkout_unreachable", error);
    else if (start.status >= 500) report("checkout_error", error, `HTTP ${start.status} ${start.data.code ?? ""}`);
    return { ok: false, error, taken: start.data.taken, soldOut: start.data.soldOut };
  }

  try {
    await loadRazorpay();
  } catch (e) {
    const error = e instanceof Error ? e.message : "Couldn't load the payment window.";
    report("razorpay_load", error);
    return { ok: false, error };
  }
  const { orderNumber, amountPaise, gatewayOrderId, publicKey, assigned } = start.data;

  return new Promise<CheckoutResult>((resolve) => {
    let rzp: RazorpayInstance;
    try {
      rzp = new window.Razorpay!({
        key: publicKey,
        order_id: gatewayOrderId,
        amount: amountPaise,
        currency: "INR",
        name: "Noisy Moves",
        theme: { color: "#d9452b" },
        description: `Order #${orderNumber}`,
        prefill: { name: customer.name, email: customer.email, contact: customer.phone },
        notes: { order_number: String(orderNumber) },
        timeout: 9 * 60, // close before the 10-minute hold runs out
        handler: async (r: RazorpayResponse) => {
          hooks.onPaid?.();
          const done = await post("confirm-payment", r);
          if (!done.ok) report("confirm_failed", done.data.error ?? "Couldn't confirm the payment", `HTTP ${done.status} · Razorpay order ${r.razorpay_order_id}`);
          resolve(done.ok
            ? { ok: true, status: done.data.status, orderNumber, assigned }
            : { ok: false, error: done.data.error ?? "We couldn't confirm the payment. If money left your account, we'll email you." });
        },
        modal: {
          ondismiss: () => resolve({ ok: false, cancelled: true, error: "Payment cancelled. Your numbers are held for a few more minutes." }),
        },
      });
    } catch (e) {
      console.error("[checkout] Razorpay failed to open", e);
      report("razorpay_open", "The payment window couldn't open.", e);
      resolve({ ok: false, error: "The payment window couldn't open. Please try again, or email help@noisymoves.com." });
      return;
    }
    rzp.on("payment.failed", () => { /* Razorpay shows its own retry screen */ });
    rzp.open();
    hooks.onOpen?.();
  });
}
