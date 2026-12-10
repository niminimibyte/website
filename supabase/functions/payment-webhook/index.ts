// Gateway -> server notice that a payment succeeded. Backs up the browser
// call in case the buyer closes the tab before it runs.
import { adminClient } from "../_shared/common.ts";
import { getGateway } from "../_shared/gateway.ts";
import { notifyNewOrder } from "../_shared/notify.ts";
import { alertOnce } from "../_shared/alert.ts";

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });
  const raw = await req.text();
  const result = await getGateway().verifyWebhook(raw, req.headers);
  if (result === null) return new Response("Bad signature", { status: 401 });
  if (result === "ignore") return new Response("ok");
  const db = adminClient();
  const { error } = await db.rpc("confirm_payment", {
    p_gateway_order_id: result.gatewayOrderId, p_gateway_payment_id: result.paymentId,
  });
  if (error) {
    console.error(error);
    await alertOnce(db, "server:webhook", "A paid order couldn't be confirmed from Razorpay",
      `Razorpay told us order ${result.gatewayOrderId} was paid, but the database refused to mark it paid. Razorpay will retry.\n\nError: ${error.message}`.slice(0, 800));
    return new Response("Retry later", { status: 500 });
  }
  await notifyNewOrder(db, result.gatewayOrderId); // emails the admins once per order
  return new Response("ok");
});
