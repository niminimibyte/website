"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { useCart } from "./cart-context";
import Wordmark from "./wordmark";
import AddedPanel from "./added-panel";

const navigation = [
  ["Home", "/"],
  ["How to play", "/how-to-play"],
  ["Journey", "/journey"],
  ["Shop", "/shop"],
  ["My orders", "/account"],
] as const;

export default function SiteShell({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { count, ready, lastAdded } = useCart();
  const pathname = usePathname();

  // eslint-disable-next-line react-hooks/set-state-in-effect -- close the menu after navigating
  useEffect(() => setMenuOpen(false), [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  return (
    <>
      <a className="skip" href="#content">Skip to content</a>
      <header className={`site-header${menuOpen ? " open" : ""}`}>
        <Link className="brand" href="/" aria-label="Noisy Moves, home">
          <Wordmark />
        </Link>
        <nav id="site-nav" className="nav" aria-label="Main">
          {navigation.map(([label, href]) => (
            <Link key={href} href={href} onClick={() => setMenuOpen(false)} aria-current={pathname === href || (href !== "/" && pathname.startsWith(href)) ? "page" : undefined}>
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
          {menuOpen ? "Close" : "Menu"}
        </button>
        <AddedPanel />
      </header>

      <div id="content">{children}</div>

      <footer className="site-footer">
        <div className="footer-brand">
          <Wordmark />
          <p>Made for the nights you&apos;ll still be talking about. By Nimisha Modi, in Bangalore.</p>
        </div>
        <div className="footer-links">
          <Link href="/how-to-play">How to play</Link>
          <Link href="/journey">Journey</Link>
          <Link href="/shop">Shop</Link>
          <Link href="/cart">Cart</Link>
          <Link href="/account">My orders</Link>
          <a href="mailto:nimisha@noisymoves.com">nimisha@noisymoves.com</a>
        </div>
        <nav className="footer-legal" aria-label="Policies">
          <Link href="/contact">Contact</Link>
          <Link href="/shipping">Shipping</Link>
          <Link href="/refunds">Refunds</Link>
          <Link href="/terms">Terms</Link>
          <Link href="/privacy">Privacy</Link>
        </nav>
        <p className="footer-small">&copy; {new Date().getFullYear()} Noisy Moves</p>
      </footer>
    </>
  );
}
