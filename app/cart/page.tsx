import type { Metadata } from "next";
import CartView from "./cart-view";

export const metadata: Metadata = { title: "Cart", robots: { index: false } };

export default function CartPage() {
  return (
    <main className="cart">
      <h1>Your cart</h1>
      <CartView />
    </main>
  );
}
