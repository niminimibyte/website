// Called by the browser right after a successful payment. The signature is
// checked here, so a faked success can't mark an order paid.
import { adminClient, cors, json } from "../_shared/common.ts";
import { getGateway } from "../_shared/gateway.ts";
import { notifyNewOrder } from "../_shared/notify.ts";
import { alertOnce } from "../_shared/alert.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(req) });
  if (req.method !== "POST") return json(req, { error: "Method not allowed" }, 405);
  let body: Record<string, string>;
  try { body = await req.json(); } catch { return json(req, { error: "Bad request" }, 400); }

  const verified = await getGateway().verifyClientPayment(body);
  if (!verified) return json(req, { error: "Payment could not be verified." }, 400);

  const db = adminClient();
  const { data, error } = await db.rpc("confirm_payment", {
    p_gateway_order_id: verified.gatewayOrderId, p_gateway_payment_id: verified.paymentId,
  });
  if (error) {
    console.error(error);
    await alertOnce(db, "server:confirm", "A payment went through but the order wasn't marked paid",
      `Razorpay took the money for order ${verified.gatewayOrderId} (payment ${verified.paymentId}), but the database couldn't mark it paid. The Razorpay webhook usually retries this; if the order still isn't paid in admin, check Razorpay.\n\nError: ${error.message}`.slice(0, 800));
    return json(req, { error: "We received your payment but couldn't update the order. We'll email you." }, 500);
  }
  await notifyNewOrder(db, verified.gatewayOrderId); // emails the admins once per order
  return json(req, { status: data }); // 'paid' | 'already_paid' | 'needs_refund'
});
