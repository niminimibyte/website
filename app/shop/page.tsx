import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { bundleSaving, products, rupees } from "../products";
import { EDITION_SIZE } from "../stock";
import EditionStamp from "../edition-stamp";
import { FIRST_RUN } from "../first-run-note";
import NumbersLeft from "./numbers-left";
import ReservedCount from "../reserved-count";
import LiveLetters from "../fx/live-letters";
import { business } from "@/lib/business";

export const metadata: Metadata = {
  title: "Shop",
  description: "Buy BLURT!, Fifty Shades of Blue, or both games together.",
};

export default function Shop() {
  return (
    <main className="shop">
      <header className="shop-head">
        <p className="eyebrow">Noisy Moves shop</p>
        <h1><LiveLetters text="Shop" /></h1>
        <p>Two games, or both at once for {rupees(bundleSaving())} less. Free delivery anywhere in India.</p>
      </header>
      <section className="edition-hero" aria-labelledby="edition-hero-title" data-reveal>
        <div className="edition-hero-copy">
          <p className="eyebrow">Only {EDITION_SIZE} of each game</p>
          <h2 id="edition-hero-title">The launch edition.</h2>
          <p>
            This is the first run, and it&apos;s small. Every box has its own number. When you order, I set aside the
            box with your number and pack it myself. No two boxes are the same, and once a number is gone, it&apos;s gone.
          </p>
          <ul className="edition-points">
            <li><strong>{EDITION_SIZE}</strong> boxes per game</li>
            <li><strong>1 of 1</strong> numbers, packed by me</li>
            <li><strong>You</strong> choose your number</li>
          </ul>
        </div>
        <EditionStamp className="stamp-lg" />
      </section>
      <ul className="shop-list">
        {products.map((p) => (
          <li key={p.slug} className={`shop-item theme-${p.theme}`} data-reveal>
            <Link href={`/shop/${p.slug}`} className="shop-photo photo-soft">
              {p.theme === "bundle" ? (
                // Both games: each box in its own picture, side by side, never one combined image.
                <span className="shop-photo-pair">
                  {[p.images[0], p.images[3]].map((img) => (
                    <Image key={img.src} src={img.src.replace(".jpg", "-sm.jpg")} alt={img.alt} width={800} height={600} sizes="(max-width: 860px) 50vw, 25vw" />
                  ))}
                </span>
              ) : (
                <Image src={p.images[0].src.replace(".jpg", "-sm.jpg")} alt={p.images[0].alt} width={800} height={600} sizes="(max-width: 860px) 100vw, 50vw" />
              )}
            </Link>
            <div className="shop-info">
              <p className="eyebrow"><span className="dot" /> No. {p.no} &middot; {p.kind}</p>
              <p className="le-pill">Launch edition &middot; {p.boxes.length > 1 ? "two numbered boxes" : `only ${EDITION_SIZE} boxes`}</p>
              <h2><Link href={`/shop/${p.slug}`}>{p.name}</Link></h2>
              <p>{p.tagline}</p>
              {p.slug !== "blurt" && <p className="first-run-pill">Fifty Shades of Blue: only {FIRST_RUN} boxes in the first run <ReservedCount className="reserved-inline" /></p>}
              <p className="shop-meta">{p.meta}</p>
              <p className="price">
                {rupees(p.price)}
                {p.theme === "bundle" && <span className="saving">You save {rupees(bundleSaving())}</span>}
              </p>
              <div className="shop-actions">
                <Link className="btn" href={`/shop/${p.slug}`}>
                  {p.boxes.length > 1 ? "See the bundle" : "See the game"}
                </Link>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <section data-reveal className="shop-block" aria-labelledby="left-title">
        <h2 id="left-title">Launch edition numbers left</h2>
        <p>Every box is numbered 1 to {EDITION_SIZE}. Once a number is taken, it&apos;s someone else&apos;s.</p>
        <NumbersLeft />
      </section>

      <section data-reveal className="shop-block" aria-labelledby="compare-title">
        <h2 id="compare-title">Which one?</h2>
        <div className="compare-wrap">
          <table className="compare">
            <thead>
              <tr><th scope="col"><span className="sr-only">Detail</span></th><th scope="col">BLURT!</th><th scope="col">Fifty Shades of Blue</th><th scope="col">Both games</th></tr>
            </thead>
            <tbody>
              <tr><th scope="row">Kind of game</th><td>Fast word game</td><td>Colour matching</td><td>One loud, one quiet</td></tr>
              <tr><th scope="row">Players</th><td>2–8</td><td>2–5</td><td>2–8</td></tr>
              <tr><th scope="row">Time</th><td>10 min</td><td>15–20 min</td><td>A whole evening</td></tr>
              <tr><th scope="row">Ages</th><td>14+</td><td>14+</td><td>14+</td></tr>
              <tr><th scope="row">Best for</th><td>Big, noisy groups</td><td>Sharp eyes and stubborn friends</td><td>Game nights and gifts</td></tr>
              <tr><th scope="row">Price</th>{products.map((p) => <td key={p.slug}><strong>{rupees(p.price)}</strong></td>)}</tr>
            </tbody>
          </table>
        </div>
      </section>

      <section data-reveal className="shop-block shop-box" aria-labelledby="box-title">
        <div>
          <h2 id="box-title">What&apos;s in the box</h2>
          <ul>
            <li><strong>BLURT!:</strong> the full deck of rule cards and dark cards, plus a one-page rule sheet.</li>
            <li><strong>Fifty Shades of Blue:</strong> 50 cards (25 shades, two of each) with gold-foiled backs, plus a rule sheet.</li>
            <li><strong>Launch edition:</strong> the number you chose, printed on the lid.</li>
          </ul>
          <p className="shop-small">Rules are on each game&apos;s page: <Link href="/blurt#how-to-play">BLURT!</Link> and <Link href="/fifty-shades-of-blue#how-to-play">Fifty Shades of Blue</Link>.</p>
        </div>
        <div className="shop-box-pic">
          <span className="shop-photo-pair">
            <Image src="/products/blurt-studio-cards-sm.jpg" alt="The BLURT! box with a deck and a fan of cards" width={800} height={600} />
            <Image src="/products/fsb-studio-cards-sm.jpg" alt="The Fifty Shades of Blue box with a deck and a fan of cards" width={800} height={600} />
          </span>
        </div>
      </section>

      <section data-reveal className="shop-block shop-info-grid" aria-label="Delivery, returns and bulk orders">
        <div><h3>Delivery</h3><p>Free anywhere in India. Orders are packed and handed to the courier within {business.dispatchDays} of payment.</p></div>
        <div><h3>Payment</h3><p>Pay online by card or UPI. No cash on delivery.</p></div>
        <div><h3>Returns</h3><p>Numbered boxes can&apos;t be returned. If something arrives damaged, email <a href="mailto:help@noisymoves.com">help@noisymoves.com</a>.</p></div>
        <div><h3>Cafes, offices and events</h3><p>Buying five or more? Email <a href="mailto:nimisha@noisymoves.com?subject=Bulk%20order">nimisha@noisymoves.com</a> and I&apos;ll sort it out.</p></div>
      </section>
    </main>
  );
}
