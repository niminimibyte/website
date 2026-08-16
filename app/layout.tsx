import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
  variable: "--font-inter",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://noisymoves.com"),
  title: "Noisy Moves | Game Manufacturing Company",
  description:
    "Noisy Moves is a game manufacturing company developing original play products from concept through production.",
  openGraph: {
    title: "Noisy Moves",
    description:
      "Game products built with intent, from concept through production readiness.",
    type: "website",
    images: ["/assets/noisy-moves-hero.png"],
  },
  icons: {
    icon: [{ url: "/assets/favicon.svg", type: "image/svg+xml" }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.variable}>{children}</body>
    </html>
  );
}
