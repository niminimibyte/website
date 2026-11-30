import type { Metadata } from "next";
import LegalPage from "@/components/legal-page";
import { business } from "@/lib/business";

export const metadata: Metadata = { title: "Refunds and cancellations | Noisy Moves" };

export default function Refunds() {
  const email = <a href={`mailto:${business.supportEmail}`}>{business.supportEmail}</a>;
  return (
    <LegalPage title="Refunds and cancellations">
      <p>
        Every launch-edition box is numbered and one of a kind, so we don&apos;t accept returns for change of mind.
        We will always put things right if something is wrong with your order.
      </p>

      <h2>Damaged or wrong item</h2>
      <p>
        If your box arrives damaged, has missing cards, or isn&apos;t what you ordered, email {email} within 48 hours of
        delivery with your order number and a few photos. We&apos;ll send a replacement at no cost, or refund you in full
        if we can&apos;t replace it.
      </p>

      <h2>Cancelling an order</h2>
      <p>
        You can cancel for a full refund any time before your order ships. Email {email} with your order number. Once
        it has shipped, it can&apos;t be cancelled.
      </p>

      <h2>If your number was taken</h2>
      <p>
        Rarely, a box number can sell to someone else while your payment is still going through. If that happens,
        we&apos;ll contact you to offer another number or a full refund, whichever you prefer.
      </p>

      <h2>How refunds are paid</h2>
      <p>
        Refunds go back to the original payment method through Razorpay. We start the refund within 2 working days of
        approving it; your bank usually takes 5 to 7 working days to show it.
      </p>
    </LegalPage>
  );
}
