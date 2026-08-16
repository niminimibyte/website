"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

const navigation = [
  ["Focus", "#focus"],
  ["Capabilities", "#capabilities"],
  ["About", "#about"],
  ["Contact", "#contact"],
] as const;

export default function SiteShell({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const firstMenuLinkRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 32);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.classList.toggle("menu-open", menuOpen);
    if (menuOpen) firstMenuLinkRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && menuOpen) {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }

      if (event.key === "Tab" && menuOpen) {
        const menuLinks = Array.from(
          document.querySelectorAll<HTMLAnchorElement>("#menu-overlay a[href]"),
        );
        const focusable = menuButtonRef.current
          ? [...menuLinks, menuButtonRef.current]
          : menuLinks;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.classList.remove("menu-open");
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  useEffect(() => {
    const elements = document.querySelectorAll<HTMLElement>(".reveal");
    if (!("IntersectionObserver" in window)) {
      elements.forEach((element) => element.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -7%" },
    );
    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <header className={`site-header${scrolled ? " is-scrolled" : ""}${menuOpen ? " has-menu" : ""}`}>
        <a className="brand" href="#top" onClick={closeMenu} aria-label="Noisy Moves home">
          <span className="brand-mark" aria-hidden="true">NM</span>
          <span>Noisy Moves</span>
        </a>
        <nav className="nav" aria-label="Primary navigation" aria-hidden={menuOpen}>
          {navigation.map(([label, href]) => (
            <a key={href} href={href} tabIndex={menuOpen ? -1 : undefined}>{label}</a>
          ))}
        </nav>
        <button
          ref={menuButtonRef}
          className="menu-toggle"
          type="button"
          aria-expanded={menuOpen}
          aria-controls="menu-overlay"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span aria-hidden="true" />
        </button>
      </header>

      <div
        id="menu-overlay"
        className="menu-overlay"
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        aria-hidden={!menuOpen}
      >
        <div className="menu-meta">
          <span>NOISY MOVES</span>
          <span>Game manufacturing company</span>
        </div>
        <nav aria-label="Menu navigation">
          {navigation.map(([label, href], index) => (
            <a
              key={href}
              ref={index === 0 ? firstMenuLinkRef : undefined}
              href={href}
              onClick={closeMenu}
              tabIndex={menuOpen ? 0 : -1}
            >
              <span>0{index + 1}</span>
              {label}
            </a>
          ))}
        </nav>
        <span className="overlay-email">Original game products in development</span>
      </div>

      {children}

      <footer className="site-footer">
        <span>Noisy Moves</span>
        <span>Game products in development</span>
      </footer>
    </>
  );
}
