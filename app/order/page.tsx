import type { Metadata } from "next";
import { Suspense } from "react";
import OrderView from "./order-view";

export const metadata: Metadata = { title: "Your order", robots: { index: false } };

export default function OrderPage() {
  return (
    <main className="cart order-page">
      <Suspense fallback={<p className="cart-empty">Loading your order&hellip;</p>}>
        <OrderView />
      </Suspense>
    </main>
  );
}
