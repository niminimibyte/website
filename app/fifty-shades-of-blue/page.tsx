import type { Metadata } from "next";
import EditionStamp from "../edition-stamp";
import FirstRunNote from "../first-run-note";
import Image from "next/image";
import Link from "next/link";
import ShadeMatch from "../play/shade-match";
import { getProduct, rupees } from "../products";
import { EDITION_SIZE } from "../stock";
import ScrollScene from "../fx/scroll-scene";
import Tilt from "../fx/tilt";
import PairMark from "./pair-mark";
import ShadeWalk from "./shade-walk";
import { deal, faq, goal, spirit, steps, whirlpool } from "./data";

export const metadata: Metadata = {
  title: "Fifty Shades of Blue",
  description: "Fifty Shades of Blue is a matching game with 25 blues that are very nearly the same. Match the blue, learn the rules, see all 25 shades.",
  openGraph: { title: "Fifty Shades of Blue | Noisy Moves", images: ["/products/fsb-studio-box.jpg"] },
};

export default function BlueWorld() {
  const p = getProduct("fifty-shades-of-blue")!;
  return (
    <main className="fw">
      {/* ---------- hero: the pair from the card back, one circle follows you ---------- */}
      <ScrollScene as="section" className="fw-hero" aria-labelledby="fw-title">
        <div className="fw-hero-text">
          <p className="fw-kicker">No. 02 · A colour game by Noisy Moves</p>
          <h1 id="fw-title" className="fw-title">
            <span className="fw-title-a">Fifty</span>
            <span className="fw-title-b">Shades of Blue</span>
          </h1>
          <p className="fw-lead">Twenty-five blues. Two of each. Good luck.</p>
          <p className="fw-meta">{p.meta}</p>
          <div className="fw-actions">
            <a className="fw-btn" href="#play">Match the blue</a>
            <Link className="fw-btn fw-btn-ghost" href="/shop/fifty-shades-of-blue">Buy it · {rupees(p.price)}</Link>
          </div>
        </div>
        <PairMark className="fw-mark" />
      </ScrollScene>

      {/* ---------- play ---------- */}
      <section id="play" className="fw-play" aria-labelledby="fw-play-title">
        <div className="fw-play-copy" data-reveal>
          <p className="fw-label">Play a round</p>
          <h2 id="fw-play-title">Match the blue</h2>
          <p>One circle holds a blue from the deck. Turn the two dials until yours matches it, then lock it in. Five blues. Trust your eyes, if you can.</p>
        </div>
        <div className="fw-play-box" data-reveal>
          <ShadeMatch />
        </div>
      </section>

      {/* ---------- the 25 shades, one screen at a time ---------- */}
      <ShadeWalk />

      {/* ---------- how to play ---------- */}
      <section id="how-to-play" className="fw-how" aria-labelledby="fw-how-title">
        <header className="fw-how-head" data-reveal>
          <p className="fw-label">How to play · 2 to 5 players</p>
          <h2 id="fw-how-title">Sounds easy. Your eyes will disagree.</h2>
          <p className="fw-goal">{goal}</p>
        </header>

        <ol className="fw-steps">
          {steps.map((st, i) => (
            <li key={st.title} data-reveal style={{ ["--i" as string]: i }}>
              <span className="fw-step-no" aria-hidden="true">{["I", "II", "III", "IV", "V"][i]}</span>
              <h3>{st.title}</h3>
              {st.lines.map((l) => <p key={l}>{l}</p>)}
              {i === 0 && (
                <table className="fw-deal">
                  <caption className="sr-only">Cards dealt to each player</caption>
                  <tbody>
                    <tr><th scope="row">Players</th>{deal.map(([n]) => <td key={n}>{n}</td>)}</tr>
                    <tr><th scope="row">Cards each</th>{deal.map(([n, c]) => <td key={n}>{c}</td>)}</tr>
                  </tbody>
                </table>
              )}
            </li>
          ))}
        </ol>

        <div className="fw-whirl" data-reveal>
          <span className="fw-whirl-mark" aria-hidden="true" />
          <div>
            <h3>The whirlpool</h3>
            <p>{whirlpool}</p>
          </div>
        </div>

        <div className="fw-foil">
          <Tilt className="fw-foil-card" max={16}>
            <Image src="/cards/fsb-back.png" alt="The gold-foiled back of a Fifty Shades of Blue card, showing the code name Storm" width={210} height={332} />
          </Tilt>
          <div data-reveal>
            <h3>The back settles it</h3>
            <p>
              Every card carries a code name on its gold-foiled back. When someone challenges a pair, flip both cards.
              Same name, same shade. No arguing.
            </p>
            <p className="fw-small">Tilt the card. Foil does that.</p>
          </div>
        </div>

        <div className="fw-extra">
          <div data-reveal>
            <h3>Spirit of the game</h3>
            <p className="fw-spirit-lede">Sharp eyes win. Sneaky hands don&apos;t.</p>
            <ul className="fw-do">{spirit.do.map((x) => <li key={x}>{x}</li>)}</ul>
            <ul className="fw-dont">{spirit.dont.map((x) => <li key={x}>{x}</li>)}</ul>
          </div>
          <div data-reveal>
            <h3>Questions people ask</h3>
            <dl>{faq.map(([q, a]) => <div key={q}><dt>{q}</dt><dd>{a}</dd></div>)}</dl>
          </div>
        </div>
      </section>

      {/* ---------- buy ---------- */}
      <section className="fw-buy" aria-labelledby="fw-buy-title">
        <Tilt className="fw-buy-photo" max={6}>
          <Image src="/products/fsb-studio-box.jpg" alt={p.images[0].alt} width={1600} height={1200} sizes="(max-width: 860px) 100vw, 50vw" />
        </Tilt>
        <div data-reveal>
          <p className="fw-label">Launch edition · only {EDITION_SIZE} boxes</p>
          <h2 id="fw-buy-title">Keep one for yourself.</h2>
          <p>A small first edition. Every box has its own number. Pick yours, and I'll set that box aside and pack it myself.</p>
          <p className="fw-price">{rupees(p.price)}</p>
          <EditionStamp className="stamp-cta" />
          <FirstRunNote />
          <Link className="fw-btn" href="/shop/fifty-shades-of-blue">Choose your number</Link>
        </div>
      </section>
    </main>
  );
}
