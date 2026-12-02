import type { Metadata } from "next";
import CheckoutView from "./checkout-view";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default function CheckoutPage() {
  return (
    <main className="cart checkout">
      <CheckoutView />
    </main>
  );
}
