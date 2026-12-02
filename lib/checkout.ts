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
  const res = await fetch(functionsUrl(name), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: anonKey,
      ...(data.session ? { Authorization: `Bearer ${data.session.access_token}` } : {}),
    },
    body: JSON.stringify(body),
  });
  return { ok: res.ok, data: await res.json().catch(() => ({})) };
}

/** Holds the numbers, opens Razorpay, and confirms the payment. */
export async function checkout(
  items: CartLine[], customer: Customer, hooks: { onOpen?: () => void; onPaid?: () => void } = {},
): Promise<CheckoutResult> {
  const start = await post("checkout", { items, customer });
  if (!start.ok) return { ok: false, error: start.data.error ?? "Something went wrong.", taken: start.data.taken, soldOut: start.data.soldOut };

  await loadRazorpay();
  const { orderNumber, amountPaise, gatewayOrderId, publicKey, assigned } = start.data;

  return new Promise<CheckoutResult>((resolve) => {
    const rzp = new window.Razorpay!({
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
        resolve(done.ok
          ? { ok: true, status: done.data.status, orderNumber, assigned }
          : { ok: false, error: done.data.error ?? "We couldn't confirm the payment. If money left your account, we'll email you." });
      },
      modal: {
        ondismiss: () => resolve({ ok: false, cancelled: true, error: "Payment cancelled. Your numbers are held for a few more minutes." }),
      },
    });
    rzp.on("payment.failed", () => { /* Razorpay shows its own retry screen */ });
    rzp.open();
    hooks.onOpen?.();
  });
}
