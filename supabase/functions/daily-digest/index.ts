// Called once a day by pg_cron (see migrations/20261210000000_alerts.sql).
// If any checkouts in the last 24 hours were abandoned (numbers held, never
// paid), emails Nimisha one summary. Sends nothing on days with none.
import { adminClient } from "../_shared/common.ts";
import { sendEmail } from "../_shared/alert.ts";

const GAME_NAMES: Record<string, string> = { blurt: "BLURT!", blue: "Fifty Shades of Blue" };
const rupees = (paise: number) => `₹${(paise / 100).toLocaleString("en-IN")}`;
const ist = (t: string) => new Date(t).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" });

type Row = {
  order_number: number; created_at: string; customer_name: string; customer_email: string; customer_phone: string;
  total_paise: number; order_items: { box_numbers: Record<string, number> }[];
};

Deno.serve(async (req) => {
  const secret = Deno.env.get("CRON_SECRET");
  if (!secret || req.headers.get("x-cron-secret") !== secret) return new Response("Forbidden", { status: 403 });

  const db = adminClient();
  const since = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
  const { data, error } = await db.from("orders")
    .select("order_number, created_at, customer_name, customer_email, customer_phone, total_paise, order_items(box_numbers)")
    .eq("status", "expired").gte("created_at", since).order("created_at").returns<Row[]>();
  if (error) { console.error(error); return new Response("Error", { status: 500 }); }

  // Leave out buyers who came back and paid later the same day.
  const { data: paid } = await db.from("orders").select("customer_email")
    .in("status", ["paid", "packed", "shipped", "delivered"]).gte("created_at", since);
  const paidEmails = new Set((paid ?? []).map((p) => p.customer_email.toLowerCase()));
  const abandoned = (data ?? []).filter((o) => !paidEmails.has(o.customer_email.toLowerCase()));
  if (abandoned.length === 0) return new Response("nothing to send");

  const lines = abandoned.map((o) => {
    const boxes = o.order_items.flatMap((i) => Object.entries(i.box_numbers).map(([g, n]) => `${GAME_NAMES[g] ?? g} No. ${n}`)).join(", ");
    return `#${o.order_number} · ${ist(o.created_at)} · ${rupees(o.total_paise)}\n  ${o.customer_name} · ${o.customer_email} · ${o.customer_phone}\n  ${boxes}`;
  });
  const n = abandoned.length;
  await sendEmail(
    `${n} unfinished ${n === 1 ? "checkout" : "checkouts"} on noisymoves.com in the last day`,
    [
      `${n === 1 ? "This buyer" : "These buyers"} held box numbers but didn't finish paying. The numbers are back on sale.`,
      "Usually someone just changed their mind, but a few in a row can mean payments are failing, so it may be worth a message.",
      "",
      ...lines,
      "",
      "Admin: https://noisymoves.com/admin/",
    ].join("\n"),
  );
  return new Response("sent");
});
