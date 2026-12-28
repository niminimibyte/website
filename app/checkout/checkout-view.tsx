"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import EmailCode from "@/components/email-code";
import { signOut, useSession } from "@/lib/auth";
import { track } from "@/lib/analytics";
import { checkout, type Customer } from "@/lib/checkout";
import { HEARD_ELSEWHERE, HEARD_FROM } from "@/lib/heard-from";
import { useCart } from "../cart-context";
import { gameNames, getProduct, rupees, type GameId } from "../products";

const STATES = [
  "Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chandigarh", "Chhattisgarh",
  "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir",
  "Jharkhand", "Karnataka", "Kerala", "Ladakh", "Lakshadweep", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya",
  "Mizoram", "Nagaland", "Odisha", "Puducherry", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura",
  "Uttar Pradesh", "Uttarakhand", "West Bengal",
];

type Address = Omit<Customer, "email">;
const emptyAddress: Address = { name: "", phone: "", address_line1: "", address_line2: "", city: "", state: "", pincode: "", heard_from: "", heard_from_detail: "" };
const SAVED = "noisy-moves-delivery-v1";
const phoneOk = (p: string) => /^(\+91[\s-]?)?[6-9]\d{9}$/.test(p.replace(/\s/g, ""));

type Step = "account" | "delivery" | "review";
type Busy = null | "starting" | "paying" | "confirming";

const boxText = (slug: string, numbers: Partial<Record<GameId, number>>) => {
  const p = getProduct(slug)!;
  return (Object.entries(numbers) as [GameId, number][]).map(([g, n]) => `${p.boxes.length > 1 ? gameNames[g] + " " : "Box "}No. ${n}`).join(" + ");
};

/**
 * A normal checkout: sign in with an email code, add a delivery address,
 * review everything, then pay. The order summary stays on screen throughout.
 */
export default function CheckoutView() {
  const { lines, ready, subtotal, remove, clear } = useCart();
  const router = useRouter();
  const session = useSession();
  const [step, setStep] = useState<Step>("account");
  const [addr, setAddr] = useState<Address>(emptyAddress);
  const [agreed, setAgreed] = useState(false);
  const [busy, setBusy] = useState<Busy>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(SAVED) ?? "null") as Address | null;
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-off restore of the last address used here
      if (saved) setAddr({ ...emptyAddress, ...saved });
    } catch { /* ignore */ }
  }, []);

  // Signing in moves you on to delivery; signing out sends you back.
  useEffect(() => {
    if (session === undefined) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- follow the sign-in state
    setStep((s) => (session ? (s === "account" ? "delivery" : s) : "account"));
  }, [session]);

  // Each checkout step reached, for the shop -> paid funnel.
  useEffect(() => {
    if (session !== undefined) track("checkout_step", { step });
  }, [step, session]);

  const email = session?.user.email ?? "";
  const field = (k: keyof Address) => ({
    value: addr[k] ?? "",
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setAddr({ ...addr, [k]: e.target.value }),
  });

  if (!ready || session === undefined) return <p className="cart-empty">Loading checkout&hellip;</p>;
  if (lines.length === 0 && !busy)
    return (
      <div className="cart-empty">
        <h1>Checkout</h1>
        <p>Your cart is empty.</p>
        <Link className="btn" href="/shop">Go to the shop</Link>
      </div>
    );

  const saveDelivery = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneOk(addr.phone)) { setError("Please enter a 10-digit Indian mobile number."); return; }
    const elsewhere = addr.heard_from === HEARD_ELSEWHERE;
    if (elsewhere && !addr.heard_from_detail?.trim()) { setError("Please tell us where you came across our games."); return; }
    setError(null);
    localStorage.setItem(SAVED, JSON.stringify(addr));
    setAgreed(false);
    track("delivery_saved", { state: addr.state, heard_from: addr.heard_from });
    setStep("review");
  };

  const pay = async () => {
    setBusy("starting");
    setError(null);
    const products = lines.map((l) => l.slug);
    track("payment_started", { value: subtotal, currency: "INR", items: lines.length, products });
    const result = await checkout(
      lines.map((l) => ({ product: l.slug, numbers: l.numbers })),
      { ...addr, heard_from_detail: addr.heard_from === HEARD_ELSEWHERE ? addr.heard_from_detail?.trim() : "", email },
      {
        onOpen: () => { setBusy("paying"); track("payment_window_opened", { value: subtotal }); },
        onPaid: () => setBusy("confirming"),
      },
    ).catch((e) => {
      console.error("[checkout] unexpected error", e);
      return { ok: false as const, error: `Something went wrong (${e instanceof Error ? e.message : String(e)}). Please try again.` };
    });

    if (result.ok) {
      track("order_paid", {
        order_number: result.orderNumber, revenue: subtotal, value: subtotal, currency: "INR",
        items: lines.length, products, heard_from: addr.heard_from, needs_refund: result.status === "needs_refund",
      });
      clear();
      router.push(`/order/?n=${result.orderNumber}&new=1${result.status === "needs_refund" ? "&refund=1" : ""}`);
      return;
    }
    setBusy(null);
    if ("taken" in result && result.taken) {
      const [game, n] = result.taken as [GameId, string];
      const line = lines.find((l) => l.numbers[game] === Number(n));
      if (line) remove(line.id);
      track("checkout_failed", { reason: "number_taken", game, value: subtotal });
      setError(`${gameNames[game]} No. ${n} was just taken by someone else, so it's been taken out of your order. Go back to the shop to pick another number, or pay for the rest.`);
      return;
    }
    track("checkout_failed", { reason: result.error, value: subtotal });
    setError(result.error);
  };

  const steps: { id: Step; title: string }[] = [
    { id: "account", title: "Sign in" },
    { id: "delivery", title: "Delivery address" },
    { id: "review", title: "Review and pay" },
  ];
  const order = steps.findIndex((s) => s.id === step);

  return (
    <>
      <div className="checkout-top">
        <h1>Checkout</h1>
        <Link className="btn-plain" href="/cart">← Back to cart</Link>
      </div>
      <div className="checkout-grid">
        <div className="checkout-steps-col">
          {steps.map((s, i) => {
            const state = i < order ? "done" : i === order ? "open" : "todo";
            return (
              <section key={s.id} className={`co-step co-${state}`} aria-current={state === "open" ? "step" : undefined}>
                <header className="co-head">
                  <span className="co-num" aria-hidden="true">{state === "done" ? "✓" : i + 1}</span>
                  <h2>{s.title}</h2>
                  {state === "done" && s.id !== "account" && !busy && (
                    <button type="button" className="btn-plain" onClick={() => setStep(s.id)}>Change</button>
                  )}
                  {state === "done" && s.id === "account" && !busy && (
                    <button type="button" className="btn-plain" onClick={() => signOut()}>Not you?</button>
                  )}
                </header>

                {/* Summaries of finished steps */}
                {state === "done" && s.id === "account" && <p className="co-summary ph-mask">{email} <span className="verified">Verified</span></p>}
                {state === "done" && s.id === "delivery" && (
                  <p className="co-summary ph-mask">
                    {`${addr.name}, ${addr.address_line1}${addr.address_line2 ? `, ${addr.address_line2}` : ""}, ${addr.city}, ${addr.state} ${addr.pincode} · ${addr.phone}`}
                  </p>
                )}

                {state === "open" && s.id === "account" && (
                  <div className="co-body">
                    <EmailCode intro="Enter your email and we'll send a 6-digit code to confirm it. Your receipt and delivery updates go here, and you can see this order later under My orders." />
                  </div>
                )}

                {state === "open" && s.id === "delivery" && (
                  <form className="co-body checkout-form" onSubmit={saveDelivery}>
                    <label>Full name<input required autoComplete="name" {...field("name")} /></label>
                    <label>Mobile number<input required type="tel" inputMode="numeric" autoComplete="tel" placeholder="10 digits, for the courier" {...field("phone")} /></label>
                    <label>Address<input required autoComplete="address-line1" placeholder="Flat, building, street" {...field("address_line1")} /></label>
                    <label>Area or landmark (optional)<input autoComplete="address-line2" {...field("address_line2")} /></label>
                    <div className="checkout-row">
                      <label>City<input required autoComplete="address-level2" {...field("city")} /></label>
                      <label>PIN code<input required inputMode="numeric" pattern="[1-9][0-9]{5}" maxLength={6} autoComplete="postal-code" {...field("pincode")} /></label>
                    </div>
                    <label>State
                      <select required autoComplete="address-level1" {...field("state")}>
                        <option value="">Choose your state</option>
                        {STATES.map((st) => <option key={st}>{st}</option>)}
                      </select>
                    </label>
                    <fieldset className="heard">
                      <legend>How did you find our games?</legend>
                      <div className="heard-options">
                        {[...HEARD_FROM, HEARD_ELSEWHERE].map((h) => (
                          <label key={h}>
                            <input type="radio" name="heard_from" required value={h} checked={addr.heard_from === h}
                              onChange={() => setAddr({ ...addr, heard_from: h })} />
                            <span>{h}</span>
                          </label>
                        ))}
                      </div>
                      {addr.heard_from === HEARD_ELSEWHERE && (
                        <label>Where was that?<input required maxLength={200} autoComplete="off" {...field("heard_from_detail")} /></label>
                      )}
                    </fieldset>
                    {error && <p className="checkout-error" role="alert">{error}</p>}
                    <button type="submit" className="btn btn-wide">Save and continue</button>
                  </form>
                )}

                {state === "open" && s.id === "review" && (
                  <div className="co-body review">
                    <p className="co-lead">Please check everything before paying. Box numbers can&apos;t be changed once the order is placed.</p>
                    <ul className="review-lines">
                      {lines.map((l) => (
                        <li key={l.id}>
                          <span>{getProduct(l.slug)!.name}<small>{boxText(l.slug, l.numbers)}</small></span>
                          <strong>{rupees(getProduct(l.slug)!.price)}</strong>
                        </li>
                      ))}
                    </ul>
                    <dl className="review-details ph-mask">
                      <dt>Deliver to</dt>
                      <dd>{addr.name}<br />{addr.address_line1}{addr.address_line2 ? <>, {addr.address_line2}</> : null}<br />{addr.city}, {addr.state} {addr.pincode}</dd>
                      <dt>Phone</dt><dd>{addr.phone}</dd>
                      <dt>Email</dt><dd>{email}</dd>
                      <dt>Delivery</dt><dd>Free. Ships in 2 working days, arrives in 3 to 7.</dd>
                    </dl>
                    <label className="review-agree">
                      <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} disabled={!!busy} />
                      <span>
                        My box numbers and address are correct, and I agree to the <Link href="/terms">terms</Link> and{" "}
                        <Link href="/refunds">refund policy</Link>.
                      </span>
                    </label>
                    {error && <p className="checkout-error" role="alert">{error}</p>}
                    <button type="button" className="btn btn-wide btn-pay" disabled={!agreed || !!busy || lines.length === 0} onClick={pay}>
                      {busy ? <><span className="btn-spinner" aria-hidden="true" /> Opening secure payment…</> : `Place order and pay ${rupees(subtotal)}`}
                    </button>
                    <p className="cart-note secure-note">
                      <span aria-hidden="true">🔒</span> Payment by Razorpay: UPI, cards, netbanking and wallets. Your box numbers are held
                      for 10 minutes while you pay.
                    </p>
                  </div>
                )}
              </section>
            );
          })}
        </div>

        <aside className="co-summary-col" aria-label="Order summary">
          <h2>Your order</h2>
          <ul className="co-items">
            {lines.map((l) => {
              const p = getProduct(l.slug)!;
              return (
                <li key={l.id}>
                  <span className="co-thumb"><Image src={p.cover.src.replace(".jpg", "-sm.jpg")} alt="" width={120} height={120} sizes="72px" /></span>
                  <span className="co-item-name">{p.name}<small>{boxText(l.slug, l.numbers)}</small></span>
                  <span className="co-item-price">{rupees(p.price)}</span>
                </li>
              );
            })}
          </ul>
          <dl className="co-totals">
            <dt>Subtotal</dt><dd>{rupees(subtotal)}</dd>
            <dt>Delivery</dt><dd>Free</dd>
            <dt className="co-grand">Total</dt><dd className="co-grand">{rupees(subtotal)}</dd>
          </dl>
          <p className="cart-note">Prices include all taxes.</p>
        </aside>
      </div>

      {(busy === "paying" || busy === "confirming") && (
        <div className="co-overlay" role="alertdialog" aria-live="assertive" aria-label="Payment in progress">
          <div className="co-overlay-card">
            <span className="btn-spinner big" aria-hidden="true" />
            {busy === "paying" ? (
              <>
                <p className="co-overlay-title">Complete your payment in the Razorpay window</p>
                <p>Your box numbers are held for you. Closing the payment window cancels it.</p>
              </>
            ) : (
              <>
                <p className="co-overlay-title">Confirming your payment…</p>
                <p>Please don&apos;t close or refresh this page. It only takes a few seconds.</p>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
