import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import BlurtMini from "../play/blurt-mini";
import { getProduct, rupees } from "../products";
import { EDITION_SIZE } from "../stock";
import PointerField from "../fx/pointer-field";
import ScrollScene from "../fx/scroll-scene";
import Tilt from "../fx/tilt";
import BlurtFace from "./face";
import { blurtCards, chain, faq, houseRules, steps } from "./data";

export const metadata: Metadata = {
  title: "BLURT!",
  description: "BLURT! is a fast word game: say the next word before you've thought about it. Play a round, learn the rules, meet every card.",
  openGraph: { title: "BLURT! | Noisy Moves", images: ["/products/blurt-box.jpg"] },
};

const floaters = [
  { src: "/cards/blurt-first.png", alt: "", cls: "f1" },
  { src: "/cards/blurt-achoo.png", alt: "", cls: "f2" },
  { src: "/cards/blurt-last.png", alt: "", cls: "f3" },
  { src: "/cards/blurt-shorter.png", alt: "", cls: "f4" },
  { src: "/cards/blurt-back.png", alt: "", cls: "f5" },
];

export default function BlurtWorld() {
  const p = getProduct("blurt")!;
  return (
    <main className="bw">
      {/* ---------- hero: loud yellow, the face watches you ---------- */}
      <PointerField as="section" className="bw-hero">
        <div className="bw-floaters" aria-hidden="true">
          {floaters.map((f) => (
            <span key={f.cls} className={`bw-float ${f.cls}`}>
              <Image src={f.src} alt={f.alt} width={210} height={332} priority />
            </span>
          ))}
        </div>
        <p className="bw-kicker">No. 01 · A word game by Noisy Moves</p>
        <h1 className="bw-title" aria-label="BLURT!">
          {Array.from("BLURT!").map((c, i) => <span key={i} aria-hidden="true" style={{ ["--i" as string]: i }}>{c}</span>)}
        </h1>
        <BlurtFace />
        <p className="bw-lead">Say the next word before you&apos;ve thought about it.</p>
        <p className="bw-meta">{p.meta}</p>
        <div className="bw-actions">
          <a className="bw-btn" href="#play">Play a round</a>
          <Link className="bw-btn bw-btn-ghost" href="/shop/blurt">Buy it · {rupees(p.price)}</Link>
        </div>
      </PointerField>

      {/* ---------- a round, word by word, as you scroll ---------- */}
      <ScrollScene as="section" mode="pin" className="bw-chain" aria-label="An example round">
        <div className="bw-chain-stick">
          <p className="bw-label">A round looks like this</p>
          <ol className="bw-chain-list">
            {chain.map(([word, rule], i) => (
              <li key={word} style={{ ["--at" as string]: (i / chain.length).toFixed(2) }}>
                <span className="bw-chain-word">{word}</span>
                {rule && <span className="bw-chain-rule">{rule} →</span>}
              </li>
            ))}
          </ol>
          <p className="bw-chain-note">It goes downhill quickly.</p>
        </div>
      </ScrollScene>

      {/* ---------- play ---------- */}
      <section id="play" className="bw-play" aria-labelledby="bw-play-title">
        <div className="bw-play-copy" data-reveal>
          <p className="bw-label">Play a round</p>
          <h2 id="bw-play-title">BLURT! against the clock</h2>
          <p>Ten cards, one word at a time. Type a word that fits the card before the timer runs out. Pick 5 seconds, or 3 if you&apos;re brave.</p>
        </div>
        <div className="bw-play-box" data-reveal>
          <BlurtMini />
        </div>
      </section>

      {/* ---------- how to play ---------- */}
      <section id="how-to-play" className="bw-how" aria-labelledby="bw-how-title">
        <header data-reveal>
          <p className="bw-label">How to play</p>
          <h2 id="bw-how-title">Learn it in two minutes. Argue about it all night.</h2>
        </header>
        <ol className="bw-steps">
          {steps.map(([title, text], i) => (
            <li key={title} data-reveal style={{ ["--i" as string]: i }}>
              <span className="bw-step-no" aria-hidden="true">{i + 1}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>

        <h3 className="bw-sub" data-reveal>Every card</h3>
        <ul className="bw-cards">
          {blurtCards.map((c, i) => (
            <li key={c.name} data-reveal style={{ ["--i" as string]: i % 4 }}>
              <Tilt className="bw-card" max={12}>
                {c.art ? (
                  <Image src={c.art} alt={`The ${c.name} card`} width={210} height={332} />
                ) : (
                  <span className="bm-css-card" style={{ ["--tone" as string]: c.tone }} role="img" aria-label={`The ${c.name} card`}><b>{c.name.toUpperCase()}</b><i aria-hidden="true" /></span>
                )}
              </Tilt>
              <h4>{c.name}</h4>
              <p>{c.rule}</p>
              <p className="bw-eg">{c.eg}</p>
            </li>
          ))}
        </ul>

        <div className="bw-extra">
          <div data-reveal>
            <h3>House rules we like</h3>
            <ul>{houseRules.map(([k, v]) => <li key={k}><strong>{k}:</strong> {v}</li>)}</ul>
          </div>
          <div data-reveal>
            <h3>Questions people ask</h3>
            <dl>{faq.map(([q, a]) => <div key={q}><dt>{q}</dt><dd>{a}</dd></div>)}</dl>
          </div>
        </div>
      </section>

      {/* ---------- buy ---------- */}
      <section className="bw-buy" aria-labelledby="bw-buy-title">
        <Tilt className="bw-buy-photo" max={6}>
          <Image src="/products/blurt-box.jpg" alt={p.images[0].alt} width={1600} height={1200} sizes="(max-width: 860px) 100vw, 50vw" />
        </Tilt>
        <div data-reveal>
          <p className="bw-label">Launch edition · numbered 1 to {EDITION_SIZE}</p>
          <h2 id="bw-buy-title">Get your box.</h2>
          <p>Pick your number, it goes on the lid, and nobody else gets it. When this edition is gone, it&apos;s gone.</p>
          <p className="bw-price">{rupees(p.price)}</p>
          <Link className="bw-btn" href="/shop/blurt">Choose your number</Link>
        </div>
      </section>
    </main>
  );
}
