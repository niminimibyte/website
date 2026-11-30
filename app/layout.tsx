import type { Metadata } from "next";
import { CartProvider } from "./cart-context";
import SiteShell from "./site-shell";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://noisymoves.com"),
  title: {
    default: "Noisy Moves | Card games for loud tables",
    template: "%s | Noisy Moves",
  },
  description:
    "Noisy Moves makes small card games in Bengaluru: BLURT!, a fast word game, and 50 Shades of Blue, a matching game that tests your eyes.",
  openGraph: {
    title: "Noisy Moves",
    description: "Small card games for loud tables. BLURT! and 50 Shades of Blue.",
    type: "website",
    images: ["/products/bundle-1.jpg"],
  },
  icons: {
    icon: [{ url: "/assets/favicon.svg", type: "image/svg+xml" }],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-IN">
      <body>
        <CartProvider>
          <SiteShell>{children}</SiteShell>
        </CartProvider>
      </body>
    </html>
  );
}
