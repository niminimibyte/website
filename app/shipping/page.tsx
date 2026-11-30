import type { Metadata } from "next";
import LegalPage from "@/components/legal-page";
import { business } from "@/lib/business";

export const metadata: Metadata = { title: "Shipping policy | Noisy Moves" };

export default function Shipping() {
  return (
    <LegalPage title="Shipping policy">
      <h2>Where we ship</h2>
      <p>Anywhere in India. We don&apos;t ship outside India yet.</p>

      <h2>Cost</h2>
      <p>Shipping is free on every order.</p>

      <h2>How long it takes</h2>
      <p>
        We pack and hand your order to the courier within {business.dispatchDays} of payment. Delivery usually takes
        another {business.deliveryDays}, depending on where you are. We email you a tracking link as soon as it ships.
      </p>

      <h2>Payment</h2>
      <p>All orders are prepaid through Razorpay (UPI, cards, netbanking and wallets). We don&apos;t offer cash on delivery.</p>

      <h2>Problems with delivery</h2>
      <p>
        If your parcel is late, lost, or arrives damaged, email{" "}
        <a href={`mailto:${business.supportEmail}`}>{business.supportEmail}</a> with your order number. See our{" "}
        <a href="/refunds">refund policy</a> for damaged or wrong items.
      </p>
    </LegalPage>
  );
}
