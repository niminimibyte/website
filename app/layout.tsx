import type { Metadata } from "next";
import "./globals.css";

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
    <html lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
