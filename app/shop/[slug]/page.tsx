import type { Metadata } from "next";
import EditionStamp from "../../edition-stamp";
import FirstRunNote from "../../first-run-note";
import Link from "next/link";
import { notFound } from "next/navigation";
import { bundleSaving, getProduct, products, rupees } from "../../products";
import BoxPicker from "../box-picker";
import Gallery from "./gallery";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getProduct((await params).slug);
  if (!p) return {};
  return {
    title: p.name,
    description: p.tagline,
    openGraph: { title: `${p.name} | Noisy Moves`, description: p.tagline, images: [p.images[0].src] },
  };
}

export default async function ProductPage({ params }: Props) {
  const p = getProduct((await params).slug);
  if (!p) notFound();
  const others = products.filter((o) => o.slug !== p.slug);

  return (
    <main className={`product theme-${p.theme}`}>
      <p className="crumbs"><Link href="/shop">Shop</Link> / {p.name}</p>
      <div className="product-grid">
        <Gallery images={p.images} boxes={p.boxes.map((g) => (g === "blue" ? "fsob" : "blurt"))} />
        <div className="product-info">
          <p className="eyebrow"><span className="dot" /> No. {p.no} &middot; {p.kind}</p>
          <h1>{p.name}</h1>
          <p className="product-tagline">{p.tagline}</p>
          <p className="price">
            {rupees(p.price)}
            {p.theme === "bundle" && <span className="saving">You save {rupees(bundleSaving())}</span>}
          </p>
          <div className="edition-row">
            <EditionStamp follow />
            <p>A small first run. Every box has its own number. Pick yours below, and I&apos;ll set that box aside and pack it myself.</p>
          </div>
          {p.slug !== "blurt" && <FirstRunNote />}
          <BoxPicker slug={p.slug} />
          <dl className="facts">
            {p.facts.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <h2>How it plays</h2>
          {p.howItPlays.map((para) => <p key={para}>{para}</p>)}
          {p.theme !== "bundle" && (
            <p className="product-world">
              <Link className="text-link" href={p.theme === "blurt" ? "/blurt" : "/fifty-shades-of-blue"}>
                {p.theme === "blurt" ? "Every card, the full rules and a round to play" : "All 25 shades, the full rules and a round to play"}
              </Link>
            </p>
          )}
        </div>
      </div>
      <nav className="also" aria-label="Other products">
        {others.map((o) => (
          <Link key={o.slug} href={`/shop/${o.slug}`}>
            <span>{o.name}</span> {rupees(o.price)}
          </Link>
        ))}
      </nav>
    </main>
  );
}
