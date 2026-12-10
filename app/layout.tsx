import type { Metadata } from "next";
import Analytics from "./analytics";
import { CartProvider } from "./cart-context";
import SiteShell from "./site-shell";
import "./globals.css";
import "./styles/fx.css";
import "./styles/house.css";
import "./styles/zones.css";
import "./styles/blurt.css";
import "./styles/blue.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://noisymoves.com"),
  title: {
    default: "Noisy Moves | Card games from Bangalore",
    template: "%s | Noisy Moves",
  },
  description:
    "Noisy Moves makes card games in Bangalore: BLURT!, a fast word game, and Fifty Shades of Blue, a matching game that tests your eyes.",
  openGraph: {
    title: "Noisy Moves",
    description: "Small card games from Bangalore: BLURT! and Fifty Shades of Blue.",
    type: "website",
    images: ["/products/fsb-box-photo.jpg"],
  },
  icons: {
    icon: [{ url: "/assets/favicon.svg", type: "image/svg+xml" }],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-IN" data-scroll-behavior="smooth">
      <body>
        <Analytics />
        <CartProvider>
          <SiteShell>{children}</SiteShell>
        </CartProvider>
      </body>
    </html>
  );
}
