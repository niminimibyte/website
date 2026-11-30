import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { bundleSaving, products, rupees } from "../products";
import { EDITION_SIZE } from "../stock";

export const metadata: Metadata = {
  title: "Shop",
  description: "Buy BLURT!, 50 Shades of Blue, or both games together.",
};

export default function Shop() {
  return (
    <main className="shop">
      <header className="shop-head">
        <p className="eyebrow">Noisy Moves shop</p>
        <h1>Shop</h1>
        <p>Two games, or both at once for {rupees(bundleSaving())} less. Free delivery anywhere in India.</p>
      </header>
      <p className="edition-note">
        <strong>Launch edition.</strong> Every box is numbered, 1 to {EDITION_SIZE}, and you choose yours.
        When a number&apos;s sold it&apos;s gone, and this edition won&apos;t be printed again.
      </p>
      <ul className="shop-list">
        {products.map((p) => (
          <li key={p.slug} className={`shop-item theme-${p.theme}`}>
            <Link href={`/shop/${p.slug}`} className="shop-photo plate">
              <Image src={p.images[0].src.replace(".jpg", "-sm.jpg")} alt={p.images[0].alt} width={800} height={600} sizes="(max-width: 860px) 100vw, 50vw" />
            </Link>
            <div className="shop-info">
              <p className="eyebrow"><span className="dot" /> No. {p.no} &middot; {p.kind}</p>
              <h2><Link href={`/shop/${p.slug}`}>{p.name}</Link></h2>
              <p>{p.tagline}</p>
              <p className="shop-meta">{p.meta}</p>
              <p className="price">
                {rupees(p.price)}
                {p.theme === "bundle" && <span className="saving">You save {rupees(bundleSaving())}</span>}
              </p>
              <div className="shop-actions">
                <Link className="btn" href={`/shop/${p.slug}`}>
                  {p.boxes.length > 1 ? "Choose your two boxes" : "Choose your box number"}
                </Link>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}
