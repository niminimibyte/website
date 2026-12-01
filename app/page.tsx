import EditionDial from "./edition-dial";
import HeroAlbum from "./hero-album";
import BlurtMini from "./play/blurt-mini";
import ShadePair from "./play/shade-pair";
import Image from "next/image";
import Link from "next/link";
import { getProduct, rupees } from "./products";
import { EDITION_SIZE } from "./stock";
import { Noise, Squiggle, Stamp } from "./marks";

export default function Home() {
  const blurt = getProduct("blurt")!;
  const blue = getProduct("fifty-shades-of-blue")!;
  const games = [blurt, blue];

  return (
    <main className="home">
      {/* ---------- hero ---------- */}
      <section className="hero">
        <div className="hero-copy">
          <p className="kicker">
            <Noise /> A small card game company from Bangalore
          </p>
          <h1>
            Made for the{" "}
            <span className="loud">
              nights
              <Squiggle />
            </span>{" "}
            you&apos;ll still be talking about.
          </h1>
          <p className="lede">
            I make these games for the evenings that run late: everyone leaning in, laughing too loudly, nobody
            wanting to be the first to go home. I hope they find their way to your table.
          </p>
          <div className="hero-actions">
            <Link className="btn" href="/shop">Shop the games</Link>
            <Link className="text-link" href="#collection">Meet the games</Link>
          </div>
        </div>
        <div className="hero-visual">
          <HeroAlbum />
          <Stamp className="hero-stamp" big={`1–${EDITION_SIZE}`} text={`Launch edition · Numbered 1 to ${EDITION_SIZE} · Never reprinted · `} />
        </div>
      </section>

      {/* ---------- play a round ---------- */}
      <section id="play" className="play" aria-labelledby="play-title">
        <header className="section-head">
          <p className="eyebrow">Play a round</p>
          <h2 id="play-title">Try them before they&apos;re on your table.</h2>
        </header>
        <div className="play-grid">
          <article className="play-box play-blurt">
            <h3>BLURT! against the clock</h3>
            <p>Ten cards, one word at a time. Type a word that fits the card before the timer runs out. Pick 5 seconds, or 3 if you’re brave.</p>
            <BlurtMini />
          </article>
          <article className="play-box play-blue">
            <h3>Find the <em>pair</em></h3>
            <p>Six blues, almost the same. Exactly two match. Your eyes will lie to you.</p>
            <ShadePair />
          </article>
        </div>
      </section>

      {/* ---------- the collection ---------- */}
      <section id="collection" className="collection" aria-labelledby="collection-title">
        <header className="section-head">
          <p className="eyebrow">The collection</p>
          <h2 id="collection-title">The games</h2>
          <p className="section-lede">
            Noisy Moves makes games that get a table talking over each other. Two are printed and ready to play,
            and the first boxes of each are numbered, one to {EDITION_SIZE}.
          </p>
        </header>
        <ol className="collection-list">
          {games.map((g) => (
            <li key={g.slug} className={`tile tile-${g.theme}`}>
              <Link href={`/shop/${g.slug}`} className="tile-link">
                <span className="tile-photo photo-soft">
                  <Image src={g.images[0].src.replace(".jpg", "-sm.jpg")} alt={g.images[0].alt} width={800} height={600} sizes="(max-width: 860px) 100vw, 33vw" />
                  <Image className="tile-alt" src={g.images[1].src.replace(".jpg", "-sm.jpg")} alt="" width={800} height={600} sizes="(max-width: 860px) 100vw, 33vw" />
                </span>
                <span className="tile-no">No. {g.no} <i aria-hidden="true" /> {g.kind}</span>
                <span className="tile-name">{g.name}</span>
                <span className="tile-line">{g.tagline}</span>
                <span className="tile-foot">
                  <span>{g.meta}</span>
                  <strong>{rupees(g.price)}</strong>
                </span>
              </Link>
            </li>
          ))}
        </ol>
        <p className="next-note">
          A third game is in playtesting.{" "}
          <a href="mailto:nimisha@noisymoves.com?subject=Tell%20me%20about%20game%20three">Email me</a> if you&apos;d like to
          hear when it&apos;s ready.
        </p>
      </section>

      {/* ---------- launch edition ---------- */}
      <section className="edition" aria-labelledby="edition-title">
        <div className="ticket">
          <div className="ticket-main">
            <p className="eyebrow">Launch edition</p>
            <h2 id="edition-title">Every box has a number. You choose yours.</h2>
            <p>
              The first print run is {EDITION_SIZE} boxes of each game, and each one carries its own number on the lid.
              Your lucky number, your birthday, No. 1 if you&apos;re quick. Once a number is sold it&apos;s gone, and this
              edition will not be printed again.
            </p>
            <Link className="btn btn-paper" href="/shop">Shop the games</Link>
          </div>
          <div className="ticket-stub">
            <span aria-hidden="true">No.</span>
            <EditionDial to={EDITION_SIZE} />
            <span aria-hidden="true">of {EDITION_SIZE}</span>
          </div>
        </div>
      </section>

      {/* ---------- journey teaser ---------- */}
      <section className="teaser" aria-labelledby="teaser-title">
        <div className="teaser-cards" aria-hidden="true">
          <span className="teaser-sketch" />
          <span className="teaser-proto">LAST<br />LETTER</span>
          <Image src="/cards/blurt-last.png" alt="" width={210} height={332} />
        </div>
        <div>
          <p className="eyebrow">The journey</p>
          <h2 id="teaser-title">From a napkin doodle to 230 printed boxes.</h2>
          <p>How two games went from a notebook in Bangalore to your table, with every wrong turn on the way.</p>
          <Link className="text-link" href="/journey">Read the journey</Link>
        </div>
      </section>
    </main>
  );
}
