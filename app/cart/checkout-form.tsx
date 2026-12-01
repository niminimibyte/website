"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import EmailCode from "@/components/email-code";
import { signOut, useSession } from "@/lib/auth";
import { checkout, type Customer } from "@/lib/checkout";
import { useCart } from "../cart-context";
import { gameNames, getProduct, rupees, type GameId } from "../products";

const STATES = [
  "Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chandigarh", "Chhattisgarh",
  "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir",
  "Jharkhand", "Karnataka", "Kerala", "Ladakh", "Lakshadweep", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya",
  "Mizoram", "Nagaland", "Odisha", "Puducherry", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura",
  "Uttar Pradesh", "Uttarakhand", "West Bengal",
];

const empty: Customer = { name: "", email: "", phone: "", address_line1: "", address_line2: "", city: "", state: "", pincode: "" };
const SAVED = "noisy-moves-delivery-v1";

/**
 * Checkout in three steps: confirm your email with a code, fill in delivery
 * details, then check everything on a review screen before paying.
 */
export default function CheckoutForm({ total }: { total: number }) {
  const { lines, remove, clear } = useCart();
  const router = useRouter();
  const session = useSession();
  const [step, setStep] = useState<"details" | "review">("details");
  const [c, setC] = useState<Customer>(empty);
  const [agreed, setAgreed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Bring back the last delivery details used on this device.
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(SAVED) ?? "null") as Customer | null;
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-off restore
      if (saved) setC((cur) => ({ ...saved, email: cur.email }));
    } catch { /* ignore */ }
  }, []);

  const email = session?.user.email ?? "";

  const field = (k: keyof Customer) => ({
    value: c[k] ?? "",
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setC({ ...c, [k]: e.target.value }),
  });

  if (session === undefined) return <p className="cart-note">Loading&hellip;</p>;

  if (!session)
    return (
      <div className="checkout-form">
        <ol className="checkout-steps" aria-label="Checkout steps"><li aria-current="step">Email</li><li>Details</li><li>Review &amp; pay</li></ol>
        <h2>Confirm your email</h2>
        <EmailCode intro="We'll send a 6-digit code to check it's really you. Your receipt and order updates go to this email, and you can see your orders any time under My orders." />
      </div>
    );

  const toReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^(\+91[\s-]?)?[6-9]\d{9}$/.test(c.phone.replace(/\s/g, ""))) { setError("Please enter a 10-digit Indian mobile number."); return; }
    setError(null);
    localStorage.setItem(SAVED, JSON.stringify({ ...c, email: "" }));
    setAgreed(false);
    setStep("review");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const pay = async () => {
    setBusy(true);
    setError(null);
    const result = await checkout(lines.map((l) => ({ product: l.slug, numbers: l.numbers })), { ...c, email })
      .catch(() => ({ ok: false as const, error: "Something went wrong. Please try again." }));
    setBusy(false);

    if (result.ok) {
      clear();
      router.push(`/order/?n=${result.orderNumber}&new=1${result.status === "needs_refund" ? "&refund=1" : ""}`);
      return;
    }
    if ("taken" in result && result.taken) {
      const [game, n] = result.taken as [GameId, string];
      const line = lines.find((l) => l.numbers[game] === Number(n));
      if (line) remove(line.id);
      setStep("details");
      setError(`${gameNames[game]} No. ${n} was just taken by someone else, so we've taken it out of your cart. Please pick another number.`);
      return;
    }
    setError(result.error);
  };

  if (step === "review")
    return (
      <div className="checkout-form review">
        <ol className="checkout-steps" aria-label="Checkout steps"><li>Email</li><li>Details</li><li aria-current="step">Review &amp; pay</li></ol>
        <h2>Check your order</h2>
        <ul className="review-lines">
          {lines.map((l) => {
            const p = getProduct(l.slug)!;
            return (
              <li key={l.id}>
                <span>{p.name}<small>{(Object.entries(l.numbers) as [GameId, number][]).map(([g, n]) => `${p.boxes.length > 1 ? gameNames[g] + " " : "Box "}No. ${n}`).join(" + ")}</small></span>
                <strong>{rupees(p.price)}</strong>
              </li>
            );
          })}
          <li className="review-total"><span>Total, with free delivery</span><strong>{rupees(total)}</strong></li>
        </ul>
        <dl className="review-details">
          <dt>Deliver to</dt>
          <dd>{c.name}<br />{c.address_line1}{c.address_line2 ? <>, {c.address_line2}</> : null}<br />{c.city}, {c.state} {c.pincode}</dd>
          <dt>Phone</dt><dd>{c.phone}</dd>
          <dt>Email</dt><dd>{email}</dd>
        </dl>
        <button type="button" className="btn-plain" onClick={() => setStep("details")}>Change details</button>
        <label className="review-agree">
          <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
          <span>I&apos;ve checked my box numbers and address. Numbered launch-edition boxes can&apos;t be swapped after payment.</span>
        </label>
        {error && <p className="checkout-error" role="alert">{error}</p>}
        <button type="button" className="btn btn-wide" disabled={!agreed || busy || lines.length === 0} onClick={pay}>
          {busy ? <><span className="btn-spinner" aria-hidden="true" /> Opening secure payment…</> : `Pay ${rupees(total)} securely`}
        </button>
        <p className="cart-note">
          Your box numbers are held for 10 minutes while you pay. Payment is handled by Razorpay (UPI, cards, netbanking,
          wallets). We never see your card or UPI details.
        </p>
      </div>
    );

  return (
    <form className="checkout-form" onSubmit={toReview}>
      <ol className="checkout-steps" aria-label="Checkout steps"><li>Email</li><li aria-current="step">Details</li><li>Review &amp; pay</li></ol>
      <h2>Delivery details</h2>
      <p className="signed-in-as">
        Signed in as <strong>{email}</strong>{" "}
        <button type="button" className="btn-plain" onClick={() => signOut()}>Not you?</button>
      </p>
      <label>Full name<input required autoComplete="name" {...field("name")} /></label>
      <label>Mobile number<input required type="tel" inputMode="numeric" autoComplete="tel" placeholder="10 digits" {...field("phone")} /></label>
      <label>Address<input required autoComplete="address-line1" placeholder="Flat, building, street" {...field("address_line1")} /></label>
      <label>Area or landmark (optional)<input autoComplete="address-line2" {...field("address_line2")} /></label>
      <div className="checkout-row">
        <label>City<input required autoComplete="address-level2" {...field("city")} /></label>
        <label>PIN code<input required inputMode="numeric" pattern="[1-9][0-9]{5}" maxLength={6} autoComplete="postal-code" {...field("pincode")} /></label>
      </div>
      <label>State
        <select required autoComplete="address-level1" {...field("state")}>
          <option value="">Choose your state</option>
          {STATES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </label>
      {error && <p className="checkout-error" role="alert">{error}</p>}
      <button type="submit" className="btn btn-wide" disabled={lines.length === 0}>Continue to review</button>
    </form>
  );
}
