"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { isBackendConfigured } from "@/lib/supabase";
import { useCart } from "../cart-context";
import CheckoutForm from "./checkout-form";
import { gameNames, getProduct, rupees, type GameId } from "../products";

const boxLabel = (numbers: Partial<Record<GameId, number>>) =>
  (Object.entries(numbers) as [GameId, number][]).map(([g, n]) => `${gameNames[g]} No. ${n}`).join(", ");

export default function CartView() {
  const { lines, ready, subtotal, remove } = useCart();
  const [done, setDone] = useState<{ orderNumber: number; status: string } | null>(null);

  if (done)
    return (
      <div className="cart-empty" role="status">
        {done.status === "needs_refund" ? (
          <p>
            Payment received for order #{done.orderNumber}, but one of your numbers was taken a moment before your payment
            finished. I&apos;ll email you within a day to offer another number or a full refund.
          </p>
        ) : (
          <p>
            Thank you! Order #{done.orderNumber} is confirmed. A confirmation is on its way to your email, and your boxes
            ship within 2 working days.
          </p>
        )}
        <Link className="btn" href="/shop">Back to the shop</Link>
      </div>
    );

  if (!ready) return <p className="cart-empty">Loading your cart&hellip;</p>;
  if (lines.length === 0)
    return (
      <div className="cart-empty">
        <p>Nothing in here yet.</p>
        <Link className="btn" href="/shop">Go to the shop</Link>
      </div>
    );

  const summary = lines.map((l) => `${getProduct(l.slug)!.name}: ${boxLabel(l.numbers)} (${rupees(getProduct(l.slug)!.price)})`).join("\n");
  const mail = `mailto:help@noisymoves.com?subject=${encodeURIComponent("Order from noisymoves.com")}&body=${encodeURIComponent(
    `Hi Nimisha,\n\nI'd like to order:\n${summary}\n\nTotal: ${rupees(subtotal)}\n\nMy name:\nDelivery address and PIN code:\nPhone:\n`,
  )}`;

  return (
    <div className="cart-wrap">
      <ul className="cart-lines">
        {lines.map((l) => {
          const p = getProduct(l.slug)!;
          return (
            <li key={l.id}>
              <Link href={`/shop/${p.slug}`} className="cart-thumb">
                <Image src={p.images[0].src.replace(".jpg", "-sm.jpg")} alt="" width={160} height={120} sizes="120px" />
              </Link>
              <div className="cart-name">
                <Link href={`/shop/${p.slug}`}>{p.name}</Link>
                <span className="cart-boxes">
                  {(Object.entries(l.numbers) as [GameId, number][]).map(([g, n]) => (
                    <span key={g} className={`box-tag box-${g}`}>{p.boxes.length > 1 ? `${gameNames[g]} ` : "Box "}No. {n}</span>
                  ))}
                </span>
              </div>
              <span className="cart-line-total">{rupees(p.price)}</span>
              <button type="button" className="remove" onClick={() => remove(l.id)}>Remove</button>
            </li>
          );
        })}
      </ul>
      <aside className="cart-summary" aria-label="Order summary">
        <p className="cart-subtotal">
          <span>Total</span> <strong>{rupees(subtotal)}</strong>
        </p>
        <p className="cart-note">Free delivery anywhere in India. Numbered launch-edition boxes can&apos;t be returned.</p>
        {isBackendConfigured() ? (
          <CheckoutForm total={subtotal} onDone={setDone} />
        ) : (
          <>
            <button type="button" className="btn btn-wide" disabled>
              Checkout opens soon
            </button>
            <p className="cart-note">
              Online payment isn&apos;t switched on yet, so your numbers aren&apos;t held until you pay. To order now,{" "}
              <a href={mail}>email this order to me</a> and I&apos;ll reply with payment details.
            </p>
          </>
        )}
      </aside>
    </div>
  );
}
