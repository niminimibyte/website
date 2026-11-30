// Payment gateway adapter. Razorpay is implemented; another gateway only needs
// the same three functions. Choose with the PAYMENT_GATEWAY secret.

export interface GatewayOrder {
  gateway: string;
  gatewayOrderId: string;
  publicKey: string; // safe to send to the browser
}

export interface Gateway {
  name: string;
  createOrder(input: { amountPaise: number; receipt: string; notes: Record<string, string> }): Promise<GatewayOrder>;
  /** Verifies the success callback the browser sends after paying. */
  verifyClientPayment(body: Record<string, string>): Promise<{ gatewayOrderId: string; paymentId: string } | null>;
  /** Verifies a server-to-server webhook. Returns paid orders, or null if the signature is bad. */
  verifyWebhook(rawBody: string, headers: Headers): Promise<{ gatewayOrderId: string; paymentId: string } | "ignore" | null>;
}

const enc = new TextEncoder();

async function hmacHex(secret: string, message: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(message));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function env(name: string): string {
  const v = Deno.env.get(name);
  if (!v) throw new Error(`Missing secret ${name}`);
  return v;
}

export const razorpay: Gateway = {
  name: "razorpay",
  async createOrder({ amountPaise, receipt, notes }) {
    const keyId = env("RAZORPAY_KEY_ID");
    const res = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Basic " + btoa(`${keyId}:${env("RAZORPAY_KEY_SECRET")}`),
      },
      body: JSON.stringify({ amount: amountPaise, currency: "INR", receipt, notes }),
    });
    if (!res.ok) throw new Error(`Razorpay order failed: ${res.status} ${await res.text()}`);
    const data = await res.json();
    return { gateway: "razorpay", gatewayOrderId: data.id, publicKey: keyId };
  },
  async verifyClientPayment(body) {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = body;
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) return null;
    const expected = await hmacHex(env("RAZORPAY_KEY_SECRET"), `${razorpay_order_id}|${razorpay_payment_id}`);
    return safeEqual(expected, razorpay_signature) ? { gatewayOrderId: razorpay_order_id, paymentId: razorpay_payment_id } : null;
  },
  async verifyWebhook(rawBody, headers) {
    const signature = headers.get("x-razorpay-signature") ?? "";
    const expected = await hmacHex(env("RAZORPAY_WEBHOOK_SECRET"), rawBody);
    if (!safeEqual(expected, signature)) return null;
    const event = JSON.parse(rawBody);
    if (event.event === "order.paid" || event.event === "payment.captured") {
      const p = event.payload?.payment?.entity;
      if (p?.order_id && p?.id) return { gatewayOrderId: p.order_id, paymentId: p.id };
    }
    return "ignore";
  },
};

export function getGateway(): Gateway {
  const name = Deno.env.get("PAYMENT_GATEWAY") ?? "razorpay";
  if (name === "razorpay") return razorpay;
  throw new Error(`Gateway ${name} is not set up yet`);
}
