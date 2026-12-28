// POST { items: [{product, numbers}], customer: {...} }
// Holds the chosen box numbers for 10 minutes, creates the gateway order,
// and returns what the browser needs to open the payment window.
import { adminClient, cors, json } from "../_shared/common.ts";
import { getGateway } from "../_shared/gateway.ts";
import { alertOnce } from "../_shared/alert.ts";

const HOLD_MINUTES = 10;

const friendly: Record<string, string> = {
  BOX_TAKEN: "Sorry, someone just took that number. Please pick another.",
  DUPLICATE_NUMBER: "You picked the same number twice.",
  NUMBERS_MISMATCH: "Please pick a box number for each game.",
  NO_SUCH_BOX: "That box number doesn't exist.",
  EMPTY_CART: "Your cart is empty.",
  TOO_MANY_ITEMS: "That's a lot of games! Please email help@noisymoves.com for orders over 20 boxes.",
  SOLD_OUT: "Sorry, that game's launch edition has just sold out.",
};

function validCustomer(c: Record<string, string> | undefined): string | null {
  if (!c) return "Please fill in your details.";
  for (const f of ["name", "email", "phone", "address_line1", "city", "state", "pincode"]) {
    if (!c[f] || String(c[f]).trim() === "") return "Please fill in every required field.";
    if (String(c[f]).length > 200) return "One of the fields is too long.";
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email)) return "Please check your email address.";
  if (!/^(\+91[\s-]?)?[6-9]\d{9}$/.test(c.phone.replace(/\s/g, ""))) return "Please enter a 10-digit Indian mobile number.";
  if (!/^[1-9]\d{5}$/.test(c.pincode)) return "Please enter a valid 6-digit PIN code.";
  return null;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(req) });
  if (req.method !== "POST") return json(req, { error: "Method not allowed" }, 405);

  let body: { items?: unknown; customer?: Record<string, string> };
  try { body = await req.json(); } catch { return json(req, { error: "Bad request" }, 400); }

  const db = adminClient();

  // Only buyers who have confirmed their email with a sign-in code can order.
  // The order always uses that verified email, whatever the browser sent.
  const auth = req.headers.get("authorization")?.replace("Bearer ", "");
  const { data: who } = auth ? await db.auth.getUser(auth) : { data: { user: null } };
  const user = who.user;
  if (!user?.email || !user.email_confirmed_at) {
    return json(req, { error: "Please confirm your email with the code we send you before placing an order.", code: "EMAIL_NOT_VERIFIED" }, 401);
  }
  const userId = user.id;
  body.customer = { ...(body.customer ?? {}), email: user.email };

  const problem = validCustomer(body.customer);
  if (problem) return json(req, { error: problem }, 400);

  const { data, error } = await db.rpc("hold_boxes", {
    p_items: body.items, p_customer: body.customer, p_hold_minutes: HOLD_MINUTES, p_user_id: userId,
  }).single();

  if (error) {
    const code = error.message.split(":")[0];
    if (!friendly[code]) {
      console.error("hold_boxes failed", error);
      await alertOnce(db, "server:hold_boxes", "Checkout problem on noisymoves.com: box numbers couldn't be held",
        `The database refused a checkout, so the buyer couldn't pay.\n\nError: ${error.code ?? ""} ${error.message}`.slice(0, 800));
    }
    const taken = code === "BOX_TAKEN" ? error.message.split(":").slice(1) : undefined;
    const soldOut = code === "SOLD_OUT" ? error.message.split(":")[1] : undefined;
    return json(req, {
      error: friendly[code] ?? `We couldn't hold your box numbers (${error.code ?? code}). Please try again, or email help@noisymoves.com.`,
      code, taken, soldOut,
    }, friendly[code] ? 409 : 500);
  }

  const order = data as {
    order_id: string; order_number: number; total_paise: number; hold_expires_at: string;
    assigned: { product: string; numbers: Record<string, number> }[];
  };

  // How the buyer found the games. The page makes them answer; here a missing answer
  // or a failed save must never stop a sale (someone may still have an older page open).
  const heard = String(body.customer.heard_from ?? "").trim().slice(0, 60);
  if (heard) {
    const { error: heardError } = await db.from("orders").update({
      heard_from: heard,
      heard_from_detail: String(body.customer.heard_from_detail ?? "").trim().slice(0, 200) || null,
    }).eq("id", order.order_id);
    if (heardError) console.error("Couldn't save how the buyer found us", heardError);
  }

  const gateway = getGateway();
  try {
    const g = await gateway.createOrder({
      amountPaise: order.total_paise,
      receipt: `NM-${order.order_number}`,
      notes: { order_id: order.order_id },
    });
    await db.rpc("attach_gateway_order", { p_order_id: order.order_id, p_gateway: g.gateway, p_gateway_order_id: g.gatewayOrderId });
    return json(req, {
      orderNumber: order.order_number,
      amountPaise: order.total_paise,
      holdExpiresAt: order.hold_expires_at,
      assigned: order.assigned,
      gateway: g.gateway,
      gatewayOrderId: g.gatewayOrderId,
      publicKey: g.publicKey,
    });
  } catch (e) {
    console.error(e);
    await alertOnce(db, "server:gateway", "Checkout problem on noisymoves.com: Razorpay order couldn't be created",
      `Razorpay refused to start a payment, so the buyer couldn't pay. Check the Razorpay dashboard and the API keys.\n\nError: ${String(e)}`.slice(0, 800));
    // Let the numbers go straight away if we couldn't start the payment.
    await db.from("orders").update({ hold_expires_at: new Date(0).toISOString() }).eq("id", order.order_id);
    await db.rpc("release_expired_holds");
    return json(req, { error: "Payment couldn't start. Please try again in a minute." }, 502);
  }
});
