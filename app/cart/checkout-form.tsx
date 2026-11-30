"use client";

import { useState } from "react";
import { checkout, type Customer } from "@/lib/checkout";
import { useCart } from "../cart-context";
import { gameNames, rupees, type GameId } from "../products";

const STATES = [
  "Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chandigarh", "Chhattisgarh",
  "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir",
  "Jharkhand", "Karnataka", "Kerala", "Ladakh", "Lakshadweep", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya",
  "Mizoram", "Nagaland", "Odisha", "Puducherry", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura",
  "Uttar Pradesh", "Uttarakhand", "West Bengal",
];

const empty: Customer = { name: "", email: "", phone: "", address_line1: "", address_line2: "", city: "", state: "", pincode: "" };

type Done = { orderNumber: number; status: "paid" | "already_paid" | "needs_refund" };

export default function CheckoutForm({ total, onDone }: { total: number; onDone: (d: Done) => void }) {
  const { lines, remove, clear } = useCart();
  const [c, setC] = useState<Customer>(empty);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const field = (k: keyof Customer) => ({
    value: c[k] ?? "",
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setC({ ...c, [k]: e.target.value }),
  });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const result = await checkout(lines.map((l) => ({ product: l.slug, numbers: l.numbers })), c)
      .catch(() => ({ ok: false as const, error: "Something went wrong. Please try again." }));
    setBusy(false);

    if (result.ok) {
      clear();
      onDone({ orderNumber: result.orderNumber, status: result.status });
      return;
    }
    if ("taken" in result && result.taken) {
      const [game, n] = result.taken as [GameId, string];
      const line = lines.find((l) => l.numbers[game] === Number(n));
      if (line) remove(line.id);
      setError(`${gameNames[game]} No. ${n} was just taken by someone else, so we've taken it out of your cart. Please pick another number.`);
      return;
    }
    setError(result.error);
  };

  return (
    <form className="checkout-form" onSubmit={submit}>
      <h2>Delivery details</h2>
      <label>Full name<input required autoComplete="name" {...field("name")} /></label>
      <label>Email<input required type="email" autoComplete="email" {...field("email")} /></label>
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
      <button type="submit" className="btn btn-wide" disabled={busy || lines.length === 0}>
        {busy ? "Opening payment…" : `Pay ${rupees(total)}`}
      </button>
      <p className="cart-note">
        Your box numbers are held for 10 minutes while you pay. Payments are handled securely by Razorpay (UPI, cards,
        netbanking, wallets).
      </p>
    </form>
  );
}
