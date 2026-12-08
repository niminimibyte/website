import type { Metadata } from "next";
import EditionStamp from "../edition-stamp";
import Image from "next/image";
import Link from "next/link";
import BlurtMini from "../play/blurt-mini";
import { getProduct, rupees } from "../products";
import { BOX_COUNTS } from "../stock";
import PointerField from "../fx/pointer-field";
import ScrollScene from "../fx/scroll-scene";
import Tilt from "../fx/tilt";
import BlurtFace from "./face";
import { chain, faq, houseRules, steps } from "./data";

export const metadata: Metadata = {
  title: "BLURT!",
  description: "BLURT! is a fast word game: say the next word before you've thought about it. Play a round and learn the rules.",
  openGraph: { title: "BLURT! | Noisy Moves", images: ["/products/blurt-box-photo.jpg"] },
};

// Things people blurt mid-round. Deliberately not the cards: the deck stays a surprise for the box.
const blurts = [
  { word: "UMM…", cls: "f1", tone: "cream" },
  { word: "BANANA!", cls: "f2", tone: "red" },
  { word: "WAIT, WAIT", cls: "f3", tone: "blue" },
  { word: "AUNTY!", cls: "f4", tone: "pink" },
  { word: "MONSOON!", cls: "f5", tone: "green" },
  { word: "that counts!", cls: "f6", tone: "cream" },
];

export default function BlurtWorld() {
  const p = getProduct("blurt")!;
  return (
    <main className="bw">
      {/* ---------- hero: loud yellow, the face watches you ---------- */}
      <PointerField as="section" className="bw-hero">
        <div className="bw-floaters" aria-hidden="true">
          {blurts.map((b) => (
            <span key={b.cls} className={`bw-float bw-bubble ${b.cls} t-${b.tone}`}>{b.word}</span>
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
          <p>Ten words, each with a rule. Type a word that fits before the bar runs out. Pick 5, 7 or 10 seconds. The eyes are watching.</p>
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

        <p className="bw-deck-note" data-reveal>
          The deck has rule cards and a few dark cards that turn the table upside down. We&apos;re not printing them here.
          Open the box.
        </p>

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
          <Image src="/products/blurt-box-photo.jpg" alt={p.cover.alt} width={1400} height={1400} sizes="(max-width: 860px) 100vw, 50vw" />
        </Tilt>
        <div data-reveal>
          <p className="bw-label">Launch edition · only {BOX_COUNTS.blurt} boxes</p>
          <h2 id="bw-buy-title">Get your box.</h2>
          <p>A small first edition. Every box has its own number. Pick yours, and I&apos;ll set that box aside and pack it myself.</p>
          <p className="bw-price">{rupees(p.price)}</p>
          <EditionStamp className="stamp-cta" game="blurt" />
          <Link className="bw-btn" href="/shop/blurt">Choose your number</Link>
        </div>
      </section>
    </main>
  );
}
