import type { Metadata } from "next";
import AccountView from "./account-view";

export const metadata: Metadata = { title: "My orders", robots: { index: false } };

export default function AccountPage() {
  return (
    <main className="cart account">
      <AccountView />
    </main>
  );
}
