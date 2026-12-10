"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import EmailCode from "@/components/email-code";
import { signOut, useSession } from "@/lib/auth";
import { inr, longDate, myOrders, statusLabel, type Order } from "@/lib/orders";
import { gameNames, getProduct, type GameId } from "../products";

export default function AccountView() {
  const session = useSession();
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!session) return;
    myOrders().then(setOrders).catch(() => setError(true));
  }, [session]);

  if (session === undefined) return <p className="cart-empty">Loading&hellip;</p>;
  if (!session)
    return (
      <div className="account-signin">
        <h1>My orders</h1>
        <EmailCode intro="Sign in with the email you ordered with. We'll send you a 6-digit code, no password needed." />
      </div>
    );

  return (
    <>
      <h1>My orders</h1>
      <p className="signed-in-as ph-mask">
        Signed in as <strong>{session.user.email}</strong>{" "}
        <button type="button" className="btn-plain" onClick={() => signOut()}>Sign out</button>
      </p>
      {error && <p className="checkout-error">We couldn&apos;t load your orders. Please refresh the page.</p>}
      {orders === null && !error && <p className="cart-empty">Loading your orders&hellip;</p>}
      {orders?.length === 0 && (
        <div className="cart-empty">
          <p>No orders yet on this email.</p>
          <Link className="btn" href="/shop">Go to the shop</Link>
        </div>
      )}
      {orders && orders.length > 0 && (
        <ul className="order-list">
          {orders.map((o) => (
            <li key={o.id}>
              <Link href={`/order/?n=${o.order_number}`}>
                <span className="order-no">Order #{o.order_number}</span>
                <span className="order-date">{longDate(o.paid_at ?? o.created_at)}</span>
                <span className="order-items">
                  {o.order_items.map((i, k) => (
                    <span key={k}>
                      {getProduct(i.product_id)?.name ?? i.product_id}
                      {" · "}
                      {(() => {
                        const boxes = Object.entries(i.box_numbers) as [GameId, number][];
                        return boxes.length === 1
                          ? `Box No. ${boxes[0][1]}`
                          : boxes.map(([g, n]) => `${gameNames[g]} No. ${n}`).join(" + ");
                      })()}
                    </span>
                  ))}
                </span>
                <span className={`order-status status-${o.status}`}>{statusLabel[o.status] ?? o.status}</span>
                <span className="order-total">{inr(o.total_paise)}</span>
                <span className="order-open" aria-hidden="true">View receipt →</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
