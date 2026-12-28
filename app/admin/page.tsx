"use client";

import { business } from "@/lib/business";
import { billingLine2, isPickupOrder } from "@/lib/pickup";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { isBackendConfigured, supabase } from "@/lib/supabase";
import { BOX_COUNTS, isFree, useBoxes, type Box, type Game } from "@/lib/stock";
import styles from "./admin.module.css";

const GAMES: { id: Game; name: string }[] = [
  { id: "blurt", name: "BLURT!" },
  { id: "blue", name: "Fifty Shades of Blue" },
];

type Order = {
  id: string; order_number: number; created_at: string; status: string;
  customer_name: string; customer_email: string; customer_phone: string;
  address_line1: string; address_line2: string | null; city: string; state: string; pincode: string;
  total_paise: number; tracking_url: string | null; admin_note: string | null;
  heard_from?: string | null; heard_from_detail?: string | null;
  order_items: { product_id: string; box_numbers: Record<string, number> }[];
};
type Claim = { game: Game; number: number; order_id: string | null; note: string | null; number_not_printed: boolean; sold_via: string | null; buyer_email: string | null };
type BoxEvent = { id: number; action: "sold_in_person" | "marked_unsold"; remark: string | null; number_not_printed: boolean; sold_via: string | null; buyer_email: string | null; created_at: string };

/** Quick picks for where a box was sold in person. */
const SOLD_VIA = ["WhatsApp community", "Friend or family", "Instagram", "Pop-up or event"];

const rupees = (p: number) => `₹${(p / 100).toLocaleString("en-IN")}`;

function boxState(b: Box): "free" | "held" | "online" | "person" {
  if (isFree(b)) return "free";
  if (b.status === "held") return "held";
  return b.status === "sold_online" ? "online" : "person";
}

export default function AdminPage() {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(() => !isBackendConfigured());

  useEffect(() => {
    if (!isBackendConfigured()) return;
    const db = supabase();
    db.auth.getSession().then(({ data }) => { setSession(data.session); setReady(true); });
    const { data } = db.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  if (!ready) return <main className={styles.page}><p>Loading…</p></main>;
  if (!isBackendConfigured()) {
    return <main className={styles.page}><h1>Admin</h1><p>The database isn&apos;t connected yet.</p></main>;
  }
  if (!session) return <SignIn />;
  return <Dashboard email={session.user.email ?? ""} />;
}

function SignIn() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const send = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setError(null); setBusy(true);
    // shouldCreateUser: false, so only accounts that already exist (you) get a code.
    const { error } = await supabase().auth.signInWithOtp({ email: email.trim().toLowerCase(), options: { shouldCreateUser: false } });
    setBusy(false);
    if (error) setError("That email can't sign in here."); else { setSent(true); setCode(""); }
  };

  const verify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null); setBusy(true);
    const { error } = await supabase().auth.verifyOtp({ email: email.trim().toLowerCase(), token: code, type: "email" });
    setBusy(false);
    if (error) setError("That code didn't work. Use the newest email, or send a new code.");
  };

  return (
    <main className={styles.page}>
      <h1>Noisy Moves admin</h1>
      {sent ? (
        <form onSubmit={verify} className={styles.signin}>
          <label htmlFor="code">Enter the 6-digit code we emailed to {email}</label>
          <input id="code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} required autoFocus
            value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))} />
          <button type="submit" disabled={busy || code.length !== 6}>{busy ? "Checking…" : "Sign in"}</button>
          <button type="button" className={styles.link} onClick={() => send()} disabled={busy}>Send a new code</button>
          {error && <p className={styles.error}>{error}</p>}
          <p className={styles.sub}>You&apos;ll stay signed in on this device until you sign out.</p>
        </form>
      ) : (
        <form onSubmit={send} className={styles.signin}>
          <label htmlFor="email">Your email</label>
          <input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          <button type="submit" disabled={busy}>{busy ? "Sending…" : "Email me a sign-in code"}</button>
          {error && <p className={styles.error}>{error}</p>}
        </form>
      )}
    </main>
  );
}

function Dashboard({ email }: { email: string }) {
  const { boxes, error } = useBoxes();
  const [orders, setOrders] = useState<Order[]>([]);
  const [claims, setClaims] = useState<Claim[]>([]);
  const [selected, setSelected] = useState<Box | null>(null);
  const [tab, setTab] = useState<"boxes" | "orders" | "waitlist">("boxes");
  const [notAdmin, setNotAdmin] = useState(false);

  const loadPrivate = useCallback(async () => {
    const db = supabase();
    const [{ data: admin }, { data: o }, { data: c }] = await Promise.all([
      db.from("admins").select("email").limit(1),
      db.from("orders").select("*, order_items(product_id, box_numbers)")
        .not("status", "in", "(expired)").order("created_at", { ascending: false }).limit(200),
      db.from("box_claims").select("game, number, order_id, note, number_not_printed, sold_via, buyer_email"),
    ]);
    setNotAdmin(!admin || admin.length === 0);
    setOrders((o as Order[]) ?? []);
    setClaims((c as Claim[]) ?? []);
  }, []);

  useEffect(() => {
    const db = supabase();
    const ch = db.channel("admin-orders")
      .on("postgres_changes", { event: "*", schema: "public", table: "orders" }, () => loadPrivate())
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "boxes" }, () => loadPrivate())
      .subscribe((status) => { if (status === "SUBSCRIBED") loadPrivate(); });
    return () => { db.removeChannel(ch); };
  }, [loadPrivate]);

  const toShip = orders.filter((o) => ["paid", "packed", "needs_refund"].includes(o.status)).length;

  if (notAdmin) {
    return (
      <main className={styles.page}>
        <p>{email} isn&apos;t set up as an admin.</p>
        <button onClick={() => supabase().auth.signOut()}>Sign out</button>
      </main>
    );
  }

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <h1>Noisy Moves admin</h1>
        <button className={styles.link} onClick={() => supabase().auth.signOut()}>Sign out</button>
      </header>

      <nav className={styles.tabs}>
        <button aria-pressed={tab === "boxes"} onClick={() => setTab("boxes")}>Box numbers</button>
        <button aria-pressed={tab === "orders"} onClick={() => setTab("orders")}>
          Orders{toShip > 0 && <span className={styles.badge}>{toShip}</span>}
        </button>
        <button aria-pressed={tab === "waitlist"} onClick={() => setTab("waitlist")}>Waitlist</button>
      </nav>

      {error && <p className={styles.error}>Couldn&apos;t load boxes: {error}</p>}

      {tab === "boxes" && (
        <>
          <ul className={styles.legend}>
            <li><i className={styles.free} /> Available</li>
            <li><i className={styles.held} /> Someone is paying</li>
            <li><i className={styles.online} /> Sold online</li>
            <li><i className={styles.person} /> Sold in person</li>
            <li><i className={`${styles.person} ${styles.unprinted}`} /> Number not printed</li>
          </ul>
          {GAMES.map((g) => (
            <GameGrid key={g.id} game={g} boxes={boxes?.filter((b) => b.game === g.id) ?? []} onPick={setSelected}
              unprinted={new Set(claims.filter((c) => c.game === g.id && c.number_not_printed).map((c) => c.number))} />
          ))}
        </>
      )}

      {tab === "orders" && <Orders orders={orders} onChange={loadPrivate} />}

      {tab === "waitlist" && <Waitlist />}

      {selected && (
        <BoxSheet
          box={boxes?.find((b) => b.game === selected.game && b.number === selected.number) ?? selected}
          claim={claims.find((c) => c.game === selected.game && c.number === selected.number)}
          order={orders.find((o) => o.id === claims.find((c) => c.game === selected.game && c.number === selected.number)?.order_id)}
          onClose={() => setSelected(null)}
          onDone={() => { setSelected(null); loadPrivate(); }}
        />
      )}
    </main>
  );
}

function GameGrid({ game, boxes, onPick, unprinted }: {
  game: { id: Game; name: string }; boxes: Box[]; onPick: (b: Box) => void; unprinted: Set<number>;
}) {
  const counts = useMemo(() => {
    const c = { free: 0, held: 0, online: 0, person: 0 };
    boxes.forEach((b) => c[boxState(b)]++);
    return c;
  }, [boxes]);

  return (
    <section className={styles.game}>
      <h2>
        {game.name} <span>{counts.free} of {BOX_COUNTS[game.id]} left</span>
      </h2>
      <p className={styles.sub}>
        {counts.online} sold online · {counts.person} sold in person{counts.held > 0 && ` · ${counts.held} being paid for`}
      </p>
      <div className={styles.grid}>
        {boxes.map((b) => (
          <button key={b.number}
            className={`${styles[boxState(b)]}${boxState(b) === "person" && unprinted.has(b.number) ? ` ${styles.unprinted}` : ""}`}
            onClick={() => onPick(b)}
            aria-label={`${game.name} box ${b.number}, ${boxState(b)}${unprinted.has(b.number) ? ", number not printed" : ""}`}>
            {b.number}
          </button>
        ))}
      </div>
    </section>
  );
}

function BoxSheet({ box, claim, order, onClose, onDone }: {
  box: Box; claim?: Claim; order?: Order; onClose: () => void; onDone: () => void;
}) {
  const [note, setNote] = useState("");
  const [via, setVia] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [notPrinted, setNotPrinted] = useState(false);
  const [remark, setRemark] = useState("");
  const [confirmUnsold, setConfirmUnsold] = useState(false);
  const [history, setHistory] = useState<BoxEvent[]>([]);
  const [warnHeld, setWarnHeld] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const state = boxState(box);
  const name = box.game === "blurt" ? "BLURT!" : "Fifty Shades of Blue";

  useEffect(() => {
    supabase().from("box_events").select("id, action, remark, number_not_printed, sold_via, buyer_email, created_at")
      .eq("game", box.game).eq("number", box.number).order("created_at", { ascending: false }).limit(10)
      .then(({ data }) => setHistory((data as BoxEvent[]) ?? []));
  }, [box.game, box.number]);

  const markSold = async (force = false) => {
    setBusy(true);
    const { data, error } = await supabase().rpc("admin_mark_sold_in_person", {
      p_game: box.game, p_number: box.number, p_note: note.trim() || null, p_force: force, p_not_printed: notPrinted,
      p_sold_via: via, p_buyer_email: email.trim() || null,
    });
    setBusy(false);
    if (error) return setMsg(error.message);
    if (data === "held") return setWarnHeld(true);
    if (data === "sold_online") return setMsg("This one was just sold online.");
    onDone();
  };

  const markUnsold = async () => {
    setBusy(true);
    const { error } = await supabase().rpc("admin_make_available", {
      p_game: box.game, p_number: box.number, p_remark: remark.trim() || null,
    });
    setBusy(false);
    if (error) return setMsg(error.message);
    onDone();
  };

  const saleDetails = (
    <>
      <p className={styles.sub}>Where was it sold? (optional)</p>
      <div className={styles.chips} role="group" aria-label="Where it was sold">
        {SOLD_VIA.map((v) => (
          <button key={v} type="button" className={styles.chip} aria-pressed={via === v} onClick={() => setVia(via === v ? null : v)}>{v}</button>
        ))}
      </div>
      <label htmlFor="note">Remark (optional)</label>
      <input id="note" placeholder="e.g. Priya, paid UPI" value={note} onChange={(e) => setNote(e.target.value)} />
      <label htmlFor="buyer-email">Buyer&apos;s email (optional)</label>
      <input id="buyer-email" type="email" inputMode="email" autoComplete="off" placeholder="name@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
    </>
  );

  const notPrintedBox = (
    <label className={styles.check}>
      <input type="checkbox" checked={notPrinted} onChange={(e) => setNotPrinted(e.target.checked)} />
      Box number not printed on this box
    </label>
  );

  const unsoldForm = (
    <>
      {!confirmUnsold ? (
        <button disabled={busy} onClick={() => setConfirmUnsold(true)}>Mark as unsold</button>
      ) : (
        <>
          {state === "online" && (
            <p className={styles.warn}>
              This box is part of order #{order?.order_number ?? "?"}. Marking it unsold puts No. {box.number} back on sale.
              The order stays as it is, with a note added. Refund or swap the box for the buyer yourself.
            </p>
          )}
          <label htmlFor="remark">Why? (optional)</label>
          <input id="remark" autoFocus placeholder="e.g. Box damaged, sale fell through" value={remark} onChange={(e) => setRemark(e.target.value)} />
          <button className={styles.danger} disabled={busy} onClick={markUnsold}>
            {busy ? "Saving…" : `Put No. ${box.number} back on sale`}
          </button>
          <button className={styles.link} onClick={() => setConfirmUnsold(false)}>Cancel</button>
        </>
      )}
    </>
  );

  return (
    <div className={styles.backdrop} onClick={onClose}>
      <div className={styles.sheet} role="dialog" aria-modal="true" aria-label={`${name} box ${box.number}`} onClick={(e) => e.stopPropagation()}>
        <h3>{name} · Box #{box.number}</h3>

        {state === "free" && !warnHeld && (
          <>
            <p>Available on the website.</p>
            {saleDetails}
            {notPrintedBox}
            <button className={styles.primary} disabled={busy} onClick={() => markSold()}>Mark sold in person</button>
          </>
        )}

        {(state === "held" || warnHeld) && (
          <>
            <p className={styles.warn}>Someone is paying for this number right now. If you take it, their payment will be flagged for a refund.</p>
            {saleDetails}
            {notPrintedBox}
            <button className={styles.danger} disabled={busy} onClick={() => markSold(true)}>Take it anyway</button>
          </>
        )}

        {state === "person" && (
          <>
            <p>Sold in person{claim?.sold_via ? ` · ${claim.sold_via}` : ""}{claim?.note ? `: ${claim.note}` : "."}</p>
            {claim?.buyer_email && <p className={styles.sub}>Buyer: <a href={`mailto:${claim.buyer_email}`}>{claim.buyer_email}</a></p>}
            {claim?.number_not_printed && <p className={styles.sub}>Box number not printed on this box.</p>}
            {unsoldForm}
          </>
        )}

        {state === "online" && (
          <>
            <p>Sold online{order ? ` in order #${order.order_number} to ${order.customer_name}` : ""}.</p>
            {order && <p className={styles.sub}>{order.city}, {order.state} · {order.status}</p>}
            {unsoldForm}
          </>
        )}

        {msg && <p className={styles.error}>{msg}</p>}

        {history.length > 0 && (
          <details className={styles.history}>
            <summary>History</summary>
            <ul>
              {history.map((h) => (
                <li key={h.id}>
                  {new Date(h.created_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}:{" "}
                  {h.action === "sold_in_person" ? "sold in person" : "marked unsold"}
                  {h.sold_via ? ` · ${h.sold_via}` : ""}
                  {h.number_not_printed ? " (number not printed)" : ""}
                  {h.remark ? `. ${h.remark}` : ""}
                  {h.buyer_email ? ` · ${h.buyer_email}` : ""}
                </li>
              ))}
            </ul>
          </details>
        )}
        <button className={styles.link} onClick={onClose}>Close</button>
      </div>
    </div>
  );
}

const STATUSES: { value: string; label: string }[] = [
  { value: "paid", label: "Paid (to pack)" },
  { value: "packed", label: "Packed" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
  { value: "refunded", label: "Refunded" },
];

function Waitlist() {
  const [rows, setRows] = useState<{ email: string; game: string; created_at: string }[] | null>(null);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    supabase().from("waitlist").select("email, game, created_at").order("created_at", { ascending: false })
      .then(({ data }) => setRows(data ?? []));
  }, []);
  if (!rows) return <p className={styles.sub}>Loading&hellip;</p>;
  return (
    <section>
      <p className={styles.sub}>
        {rows.length} {rows.length === 1 ? "person wants" : "people want"} to hear about game No. 03.{" "}
        {rows.length > 0 && (
          <button className={styles.link} onClick={() => navigator.clipboard.writeText(rows.map((r) => r.email).join(", ")).then(() => setCopied(true))}>
            {copied ? "Copied" : "Copy all emails"}
          </button>
        )}
      </p>
      <ul className={styles.orders}>
        {rows.map((r) => (
          <li key={r.email}>
            <a href={`mailto:${r.email}`}>{r.email}</a>
            <p className={styles.sub}>{new Date(r.created_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Orders({ orders, onChange }: { orders: Order[]; onChange: () => void }) {
  const [filter, setFilter] = useState<"todo" | "all">("todo");
  const shown = orders.filter((o) => filter === "all" || ["paid", "packed", "needs_refund"].includes(o.status));

  // How buyers found the games, most common first. Only orders that were paid for.
  const heard = useMemo(() => {
    const counts = new Map<string, number>();
    orders.forEach((o) => {
      if (o.heard_from && !["pending_payment", "cancelled"].includes(o.status)) counts.set(o.heard_from, (counts.get(o.heard_from) ?? 0) + 1);
    });
    return [...counts].sort((a, b) => b[1] - a[1]);
  }, [orders]);

  const [draft, setDraft] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const update = async (o: Order) => {
    const to = draft[o.id];
    if (!to || to === o.status) return;
    const label = STATUSES.find((s) => s.value === to)?.label ?? to;
    let tracking: string | null = null;
    if (to === "shipped") {
      tracking = window.prompt(`Order #${o.order_number} shipped. Paste the courier tracking link (optional):`) || null;
    } else if (!window.confirm(`Change order #${o.order_number} to "${label}"?`)) return;
    let release = false;
    if (to === "cancelled" || to === "refunded") {
      release = window.confirm("Put this order's box numbers back on sale?\n\nOK = yes, make them available again.\nCancel = no, keep them marked sold.");
    }
    setSaving(o.id); setMsg(null);
    const { error } = await supabase().rpc("admin_set_order_status", { p_order_id: o.id, p_status: to, p_tracking_url: tracking });
    if (!error && release) await supabase().rpc("admin_release_order_boxes", { p_order_id: o.id });
    setSaving(null);
    if (error) setMsg(`Couldn't update order #${o.order_number}. Please try again.`);
    else { setMsg(`Order #${o.order_number} is now "${label}".${to === "refunded" ? " Remember to send the refund from the Razorpay dashboard." : ""}`); setDraft((d) => ({ ...d, [o.id]: "" })); }
    onChange();
  };

  return (
    <section>
      <div className={styles.tabs}>
        <button aria-pressed={filter === "todo"} onClick={() => setFilter("todo")}>To pack and ship</button>
        <button aria-pressed={filter === "all"} onClick={() => setFilter("all")}>All orders</button>
      </div>
      {msg && <p className={styles.sub} role="status">{msg}</p>}
      {heard.length > 0 && (
        <p className={styles.sub}><strong>How buyers found you:</strong> {heard.map(([h, n]) => `${h} ${n}`).join(" · ")}</p>
      )}
      {shown.length === 0 && <p className={styles.sub}>Nothing here yet.</p>}
      <ul className={styles.orders}>
        {shown.map((o) => (
          <li key={o.id} className={o.status === "needs_refund" ? styles.flag : undefined}>
            <div className={styles.orderTop}>
              <strong>#{o.order_number}</strong>
              <span className={styles.status}>{o.status.replace("_", " ")}</span>
              <span>{rupees(o.total_paise)}</span>
            </div>
            <p>
              {o.order_items.map((i) =>
                Object.entries(i.box_numbers).map(([g, n]) => `${g === "blurt" ? "BLURT!" : "Fifty Shades"} #${n}`).join(" + "),
              ).join(", ")}
            </p>
            <p className={styles.sub}>
              {o.customer_name} · {o.customer_phone} · {o.customer_email}<br />
              {isPickupOrder(o) && <><strong>{business.pickup.label} (collecting in person, no shipping)</strong><br /></>}
              {isPickupOrder(o) ? "Billing: " : ""}{o.address_line1}{billingLine2(o) ? `, ${billingLine2(o)}` : ""}, {o.city}, {o.state} {o.pincode}<br />
              {new Date(o.created_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
            </p>
            {o.heard_from && (
              <p className={styles.sub}>Found us through: <strong>{o.heard_from}</strong>{o.heard_from_detail ? ` (${o.heard_from_detail})` : ""}</p>
            )}
            {o.admin_note && <p className={styles.warn}>{o.admin_note}</p>}
            {o.tracking_url && <p><a href={o.tracking_url} target="_blank" rel="noreferrer">Tracking</a></p>}
            <div className={styles.statusRow}>
              <label>
                Status{" "}
                <select value={draft[o.id] || o.status} onChange={(e) => setDraft((d) => ({ ...d, [o.id]: e.target.value }))} disabled={saving === o.id}>
                  {STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                  {!STATUSES.some((s) => s.value === o.status) && <option value={o.status}>{o.status.replace("_", " ")}</option>}
                </select>
              </label>
              <button className={styles.primary} onClick={() => update(o)} disabled={!draft[o.id] || draft[o.id] === o.status || saving === o.id}>
                {saving === o.id ? "Saving…" : "Update"}
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
