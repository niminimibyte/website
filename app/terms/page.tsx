import type { Metadata } from "next";
import LegalPage from "@/components/legal-page";
import { business } from "@/lib/business";

export const metadata: Metadata = { title: "Terms and conditions | Noisy Moves" };

export default function Terms() {
  return (
    <LegalPage title="Terms and conditions">
      <p>
        These terms apply when you buy from noisymoves.com. The shop is run by {business.legalName}, a{" "}
        {business.structure} trading as {business.tradingName}, at {business.address}.
      </p>

      <h2>Products and prices</h2>
      <ul>
        <li>Prices are in Indian rupees and include GST. Shipping within India is free.</li>
        <li>Launch-edition boxes are numbered 1 to 100 for BLURT! and 1 to 120 for Fifty Shades of Blue. Once a number is sold it won&apos;t be sold again, and the launch edition won&apos;t be restocked.</li>
        <li>The games are recommended for players aged 14 and over.</li>
        <li>Photos show the product as accurately as we can; small colour differences between screens and print are normal.</li>
      </ul>

      <h2>Choosing a box number</h2>
      <p>
        When you go to pay, your chosen numbers are held for you for 10 minutes. If payment isn&apos;t completed in that
        time, the numbers go back on sale. Your order is confirmed only when payment succeeds and you receive a
        confirmation email.
      </p>

      <h2>Payment</h2>
      <p>
        Payments are processed by Razorpay. We never see or store your card or bank details. All orders are prepaid.
      </p>

      <h2>Shipping, cancellations and refunds</h2>
      <p>
        See our <a href="/shipping">shipping policy</a> and <a href="/refunds">refund and cancellation policy</a>.
      </p>

      <h2>Your account</h2>
      <p>
        You can buy as a guest. If you create an account, keep access to your email secure, since we sign you in with
        a link sent there.
      </p>

      <h2>Game content</h2>
      <p>
        The games, artwork, names and rules are the work of {business.tradingName}. Please don&apos;t copy or resell
        them as your own.
      </p>

      <h2>Liability</h2>
      <p>
        Our responsibility for any order is limited to the amount you paid for it. Nothing in these terms limits your
        rights under the Consumer Protection Act, 2019.
      </p>

      <h2>Law and disputes</h2>
      <p>
        These terms are governed by the laws of India, and courts in Mumbai have jurisdiction. Before going further,
        please contact our grievance officer (see <a href="/contact">Contact</a>); most problems are solved by email.
      </p>

      <h2>Changes</h2>
      <p>We may update these terms. The version on this page when you place an order applies to that order.</p>
    </LegalPage>
  );
}
