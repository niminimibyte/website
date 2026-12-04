// Emails the admins (everyone in public.admins) when an order is paid.
// Sent through Resend from the verified noisymoves.com domain.
// Secrets: RESEND_API_KEY (required), ORDER_ALERT_TO (optional, comma-separated,
// overrides the admins list), ORDER_ALERT_FROM (optional).
import type { SupabaseClient } from "npm:@supabase/supabase-js@2";

const PICKUP_LABEL = "Pick up at TTOX"; // same marker as lib/pickup.ts
const GAME_NAMES: Record<string, string> = { blurt: "BLURT!", blue: "50 Shades of Blue" };

type Order = {
  id: string; order_number: number; status: string; customer_name: string; customer_email: string;
  customer_phone: string; address_line1: string; address_line2: string | null; city: string;
  state: string; pincode: string; total_paise: number; gateway_payment_id: string | null;
};
type Item = { product_id: string; price_paise: number; box_numbers: Record<string, number>; products: { name: string } | null };

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const rupees = (paise: number) => `₹${(paise / 100).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

/**
 * Sends the alert once per order. Never throws: a failed email must not
 * break payment confirmation. If sending fails the claim is undone, so the
 * other path (webhook or browser) can try again.
 */
export async function notifyNewOrder(db: SupabaseClient, gatewayOrderId: string): Promise<void> {
  const apiKey = Deno.env.get("RESEND_API_KEY");
  if (!apiKey) { console.warn("RESEND_API_KEY not set; skipping order alert"); return; }

  let orderId: string | null = null;
  try {
    // Claim the order: only one caller gets a row back.
    const { data: order, error } = await db.from("orders")
      .update({ admin_notified_at: new Date().toISOString() })
      .eq("gateway_order_id", gatewayOrderId)
      .is("admin_notified_at", null)
      .in("status", ["paid", "needs_refund"])
      .select("id, order_number, status, customer_name, customer_email, customer_phone, address_line1, address_line2, city, state, pincode, total_paise, gateway_payment_id")
      .maybeSingle<Order>();
    if (error) throw error;
    if (!order) return; // already sent, or not paid
    orderId = order.id;

    const { data: items, error: itemsError } = await db.from("order_items")
      .select("product_id, price_paise, box_numbers, products(name)").eq("order_id", order.id).returns<Item[]>();
    if (itemsError) throw itemsError;

    let to = (Deno.env.get("ORDER_ALERT_TO") ?? "").split(",").map((s) => s.trim()).filter(Boolean);
    if (to.length === 0) {
      const { data: admins, error: adminsError } = await db.from("admins").select("email");
      if (adminsError) throw adminsError;
      to = (admins ?? []).map((a: { email: string }) => a.email);
    }
    if (to.length === 0) throw new Error("No admin email to send the order alert to");

    const pickup = order.address_line1 === PICKUP_LABEL || (order.address_line2 ?? "").startsWith(PICKUP_LABEL);
    const line2 = (order.address_line2 ?? "").replace(PICKUP_LABEL, "").replace(/^\s*·\s*/, "");
    const address = [order.address_line1, line2, `${order.city}, ${order.state} ${order.pincode}`].filter(Boolean).join(", ");
    const lines = (items ?? []).map((i) => {
      const boxes = Object.entries(i.box_numbers).map(([g, n]) => `${GAME_NAMES[g] ?? g} No. ${n}`).join(" + ");
      return { game: i.products?.name ?? i.product_id, boxes, price: rupees(i.price_paise) };
    });
    const howLabel = pickup ? "TTOX pickup (Booth B7)" : "Delivery";
    const games = [...new Set(lines.map((l) => l.game.replace(/ \(launch edition\)$/, "")))].join(" + ");
    const refund = order.status === "needs_refund";

    const subject = `${refund ? "⚠️ Paid but needs refund" : "New order"} #${order.order_number}: ${games} · ${pickup ? "TTOX pickup" : "Delivery"}`;
    const rows: [string, string][] = [
      ["Order", `#${order.order_number}`],
      ["Total", rupees(order.total_paise)],
      ["Buyer", order.customer_name],
      ["Email", order.customer_email],
      ["Phone", order.customer_phone],
      ["Fulfilment", howLabel],
      [pickup ? "Billing address" : "Ship to", address],
      ["Payment", order.gateway_payment_id ?? ""],
    ];
    const text = [
      refund ? "PAID, BUT A CHOSEN NUMBER WAS TAKEN BEFORE PAYMENT FINISHED. Refund or offer another number.\n" : "",
      ...lines.map((l) => `${l.game}: ${l.boxes} (${l.price})`),
      "",
      ...rows.map(([k, v]) => `${k}: ${v}`),
      "",
      "Admin: https://noisymoves.com/admin/",
    ].join("\n");
    const html = `<div style="font-family:system-ui,sans-serif;font-size:15px;line-height:1.5;color:#111">
${refund ? `<p style="background:#fde8e8;padding:10px;border-radius:6px"><strong>Paid, but a chosen number was taken before payment finished.</strong> Refund or offer another number.</p>` : ""}
<h2 style="margin:0 0 8px">${esc(games)} · ${esc(howLabel)}</h2>
<ul style="padding-left:18px;margin:0 0 16px">${lines.map((l) => `<li><strong>${esc(l.game)}</strong>: ${esc(l.boxes)} (${esc(l.price)})</li>`).join("")}</ul>
<table style="border-collapse:collapse">${rows.map(([k, v]) => `<tr><td style="padding:2px 12px 2px 0;color:#666">${esc(k)}</td><td>${esc(v)}</td></tr>`).join("")}</table>
<p><a href="https://noisymoves.com/admin/">Open the admin page</a></p></div>`;

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: Deno.env.get("ORDER_ALERT_FROM") ?? "Noisy Moves Orders <orders@noisymoves.com>",
        to, reply_to: order.customer_email, subject, text, html,
      }),
    });
    if (!res.ok) throw new Error(`Resend ${res.status}: ${await res.text()}`);
  } catch (e) {
    console.error("Order alert failed", e);
    if (orderId) await db.from("orders").update({ admin_notified_at: null }).eq("id", orderId);
  }
}
