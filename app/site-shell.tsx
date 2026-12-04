"use client";

import InstaLink from "./insta-link";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { useCart } from "./cart-context";
import Wordmark from "./wordmark";
import AddedPanel from "./added-panel";
import MotionRoot from "./fx/motion-root";
import LiveLetters from "./fx/live-letters";
import { zoneFor } from "./zones";

const navigation = [
  ["BLURT!", "/blurt"],
  ["Fifty Shades of Blue", "/fifty-shades-of-blue"],
  ["Journey", "/journey"],
  ["Shop", "/shop"],
  ["My orders", "/account"],
] as const;

export default function SiteShell({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { count, ready, lastAdded } = useCart();
  const pathname = usePathname();
  const zone = zoneFor(pathname);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- close the menu after navigating
  useEffect(() => setMenuOpen(false), [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    document.documentElement.classList.add("menu-lock");
    return () => { window.removeEventListener("keydown", onKey); document.documentElement.classList.remove("menu-lock"); };
  }, [menuOpen]);

  const current = (href: string) => pathname === href || (href !== "/" && pathname.startsWith(href + "/")) || (href === "/shop" && pathname.startsWith("/shop"));

  return (
    <div className="zone" data-zone={zone}>
      <MotionRoot />
      <a className="skip" href="#content">Skip to content</a>
      <header className={`site-header${menuOpen ? " open" : ""}`}>
        <Link className="brand" href="/" aria-label="Noisy Moves, home">
          <Wordmark />
        </Link>
        <nav id="site-nav" className="nav" aria-label="Main">
          {navigation.map(([label, href], i) => (
            <Link key={href} href={href} onClick={() => setMenuOpen(false)} aria-current={current(href) ? "page" : undefined} style={{ ["--i" as string]: i }}>
              {label}
            </Link>
          ))}
        </nav>
        <Link className="cart-link" href="/cart" aria-label={`Cart, ${ready ? count : 0} items`}>
          Cart{" "}
          <span className="cart-count" data-empty={!ready || count === 0} data-bump={lastAdded ? "true" : undefined} key={lastAdded?.key ?? 0}>
            {ready ? count : 0}
          </span>
        </Link>
        <button
          className="menu-toggle"
          type="button"
          aria-expanded={menuOpen}
          aria-controls="site-nav"
          onClick={() => setMenuOpen((o) => !o)}
        >
          <span className="menu-icon" aria-hidden="true"><i /><i /></span>
          {menuOpen ? "Close" : "Menu"}
        </button>
        <AddedPanel />
      </header>

      <div id="content">{children}</div>

      <footer className="site-footer">
        <div className="footer-top">
          <div>
            <p className="footer-line">Made for the nights you&apos;ll still be talking about. By Nimisha Modi, in Bangalore.</p>
            <p className="footer-insta">Game nights, new cards and behind the scenes: <InstaLink /></p>
          </div>
          <div className="footer-links">
            <Link href="/blurt">BLURT!</Link>
            <Link href="/fifty-shades-of-blue">Fifty Shades of Blue</Link>
            <Link href="/journey">Journey</Link>
            <Link href="/shop">Shop</Link>
            <Link href="/cart">Cart</Link>
            <Link href="/account">My orders</Link>
            <a href="mailto:nimisha@noisymoves.com">nimisha@noisymoves.com</a>
          </div>
        </div>
        <LiveLetters as="p" text="Noisy Moves" mode="scatter" reach={260} className="footer-mark" />
        <div className="footer-bottom">
          <nav className="footer-legal" aria-label="Policies">
            <Link href="/contact">Contact</Link>
            <Link href="/shipping">Shipping</Link>
            <Link href="/refunds">Refunds</Link>
            <Link href="/terms">Terms</Link>
            <Link href="/privacy">Privacy</Link>
          </nav>
          <p className="footer-egg">Psst. Type <kbd>blurt</kbd> or <kbd>blue</kbd> anywhere on this site.</p>
          <p className="footer-small">&copy; {new Date().getFullYear()} Noisy Moves</p>
        </div>
      </footer>
    </div>
  );
}
