"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import EmailCode from "@/components/email-code";
import { useSession } from "@/lib/auth";
import { business } from "@/lib/business";
import { getOrder, inr, longDate, statusLabel, type Order } from "@/lib/orders";
import { downloadReceipt } from "./receipt-pdf";
import { gameNames, getProduct, type GameId } from "../products";

export default function OrderView() {
  const params = useSearchParams();
  const n = Number(params.get("n"));
  const isNew = params.get("new") === "1";
  const refund = params.get("refund") === "1";
  const session = useSession();
  const [order, setOrder] = useState<Order | null | undefined>(undefined);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(false);

  useEffect(() => {
    if (!session || !n) return;
    getOrder(n).then(setOrder).catch(() => setOrder(null));
  }, [session, n]);

  if (session === undefined) return <p className="cart-empty">Loading your order&hellip;</p>;
  if (!session)
    return (
      <div className="account-signin">
        <h1>Sign in to see this order</h1>
        <EmailCode intro="Use the email you ordered with. We'll send you a 6-digit code." />
      </div>
    );
  if (order === undefined) return <p className="cart-empty">Loading your order&hellip;</p>;
  if (!order)
    return (
      <div className="cart-empty">
        <p>We couldn&apos;t find that order on this account. If you ordered with a different email, sign out and sign in with that one.</p>
        <Link className="btn" href="/account">My orders</Link>
      </div>
    );

  const save = async () => {
    setSaving(true); setSaveError(false);
    try { await downloadReceipt(order); } catch { setSaveError(true); }
    setSaving(false);
  };

  return (
    <>
      {isNew && (
        <section className={`order-thanks${refund ? " order-warn" : ""}`} role="status">
          <span className="thanks-mark" aria-hidden="true">{refund ? "!" : "✓"}</span>
          {refund ? (
            <div>
              <h1>Payment received for order #{order.order_number}</h1>
              <p>One of your numbers was taken a moment before your payment finished. I&apos;ll email you within a day to offer another number or a full refund.</p>
            </div>
          ) : (
            <div>
              <h1>Thank you! Order #{order.order_number} is confirmed.</h1>
              <p>{order.address_line1 === business.pickup.label
                ? <>Your order will be ready to collect at {business.pickup.where}, at {business.pickup.place}. Your payment receipt is below,</>
                : <>Your boxes ship within {business.dispatchDays}. Your receipt is below,</>} and you can find this order any time under <Link href="/account">My orders</Link>.</p>
            </div>
          )}
        </section>
      )}
      <Receipt order={order} />
      <p className="order-actions no-print">
        <button type="button" className="btn" disabled={saving} onClick={save}>{saving ? "Making your PDF…" : "Download receipt (PDF)"}</button>
        <Link className="btn btn-line" href="/account">All my orders</Link>
        <Link className="btn-plain" href="/shop">Back to the shop</Link>
      </p>
      {saveError && <p className="cart-note no-print" role="alert">The PDF didn&apos;t download. Try again, or use your browser&apos;s Print and choose &ldquo;Save as PDF&rdquo;.</p>}
    </>
  );
}

function Receipt({ order }: { order: Order }) {
  return (
    <article className="receipt" aria-label={`Receipt for order ${order.order_number}`}>
      <header className="receipt-head">
        <div>
          <p className="receipt-brand">{business.tradingName}</p>
          <p className="receipt-small">{business.legalName} ({business.structure})<br />{business.address}<br />{business.supportEmail}{business.gstin ? <><br />GSTIN {business.gstin}</> : null}</p>
        </div>
        <div className="receipt-meta">
          <p className="receipt-title">Receipt</p>
          <dl>
            <dt>Order</dt><dd>#{order.order_number}</dd>
            <dt>Date</dt><dd>{longDate(order.paid_at ?? order.created_at)}</dd>
            <dt>Status</dt><dd>{statusLabel[order.status] ?? order.status}</dd>
            {order.gateway_payment_id && <><dt>Payment ID</dt><dd>{order.gateway_payment_id}</dd></>}
          </dl>
        </div>
      </header>
      <section className="receipt-to">
        <h2>{order.address_line1 === business.pickup.label ? "Billed to, collecting at " + business.pickup.place : "Billed and shipped to"}</h2>
        <p>{order.customer_name}<br />{order.address_line1 === business.pickup.label ? <><strong>{business.pickup.label}</strong><br />Ready to collect at {business.pickup.where}<br /></> : <>{order.address_line1}{order.address_line2 ? `, ${order.address_line2}` : ""}<br />{order.city}, {order.state} {order.pincode}<br /></>}{order.customer_phone} · {order.customer_email}</p>
      </section>
      <table className="receipt-table">
        <thead><tr><th>Item</th><th>Box number</th><th>Amount</th></tr></thead>
        <tbody>
          {order.order_items.map((i, k) => {
            const p = getProduct(i.product_id);
            return (
              <tr key={k}>
                <td>{p?.name ?? i.product_id} (launch edition)</td>
                <td>{(Object.entries(i.box_numbers) as [GameId, number][]).map(([g, num]) => `${gameNames[g]} No. ${num}`).join(", ")}</td>
                <td>{inr(i.price_paise)}</td>
              </tr>
            );
          })}
        </tbody>
        <tfoot>
          <tr><td colSpan={2}>{order.address_line1 === business.pickup.label ? "Pickup" : "Delivery"}</td><td>Free</td></tr>
          <tr className="receipt-total"><td colSpan={2}>Total paid</td><td>{inr(order.total_paise)}</td></tr>
        </tfoot>
      </table>
      {order.tracking_url && <p className="no-print"><a href={order.tracking_url}>Track your parcel</a></p>}
      <p className="receipt-small">Paid online via Razorpay. Prices include all taxes. Questions? Email {business.supportEmail} with your order number.</p>
    </article>
  );
}
