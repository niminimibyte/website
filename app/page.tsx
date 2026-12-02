import EditionDial from "./edition-dial";
import Image from "next/image";
import Link from "next/link";
import { getProduct, rupees } from "./products";
import { EDITION_SIZE } from "./stock";
import Door from "./door";
import LiveLetters from "./fx/live-letters";
import ScrollScene from "./fx/scroll-scene";
import Tilt from "./fx/tilt";

export default function Home() {
  const blurt = getProduct("blurt")!;
  const blue = getProduct("fifty-shades-of-blue")!;

  return (
    <main className="home">
      {/* ---------- hero: type only, the letters react to the cursor ---------- */}
      <ScrollScene as="section" className="h-hero" aria-labelledby="h-title">
        <p className="h-kicker" data-reveal>
          <span className="noise-dot" aria-hidden="true"><i /><i /><i /></span>
          A small card game company from Bangalore
        </p>
        <h1 id="h-title" className="h-title">
          <LiveLetters text="Made for the nights" className="h-line" />
          <LiveLetters text="you'll still be" className="h-line h-line-indent" />
          <LiveLetters text="talking about." className="h-line" />
        </h1>
        <div className="h-foot">
          <p className="h-lede" data-reveal>
            I make these games for the evenings that run late: everyone leaning in, laughing too loudly, nobody
            wanting to be the first to go home. I hope they find their way to your table.
          </p>
          <div className="h-actions" data-reveal>
            <Link className="btn" href="/shop">Shop the games <span className="arrow" aria-hidden="true">→</span></Link>
            <Link className="text-link" href="#games">Meet the games</Link>
          </div>
        </div>
        <p className="h-scroll" aria-hidden="true"><span>Scroll</span></p>
      </ScrollScene>

      {/* ---------- the games: two doors, neutral until you point at one ---------- */}
      <section id="games" className="h-games" aria-labelledby="games-title">
        <header className="h-games-head" data-reveal>
          <h2 id="games-title">Two games. Pick a door.</h2>
          <p>
            One loud, one quiet. Both printed, both numbered: the first boxes of each run from one to {EDITION_SIZE}.
            Point at a door to see what&apos;s behind it.
          </p>
        </header>
        <div className="doors">
          <Door
            game="blurt"
            href="/blurt"
            name={blurt.name}
            line="A fast word game. Say the next word before you've thought about it."
            meta={`${blurt.meta} · ${rupees(blurt.price)}`}
            photo="/products/blurt-box-sm.jpg"
            photoAlt={blurt.images[0].alt}
            cta="Step inside"
            links={[{ href: "/blurt#play", label: "Play a round" }, { href: "/shop/blurt", label: "Buy" }]}
          />
          <Door
            game="blue"
            href="/fifty-shades-of-blue"
            name={blue.name}
            line="A matching game with 25 blues that are very nearly the same."
            meta={`${blue.meta} · ${rupees(blue.price)}`}
            photo="/products/fsb-box-sm.jpg"
            photoAlt={blue.images[0].alt}
            cta="Step inside"
            links={[{ href: "/fifty-shades-of-blue#play", label: "Match the blue" }, { href: "/shop/fifty-shades-of-blue", label: "Buy" }]}
          />
        </div>
        <p className="h-bundle" data-reveal>
          Can&apos;t choose? <Link className="text-link" href="/shop/both-games">Get both for {rupees(getProduct("both-games")!.price)}</Link>
        </p>
      </section>

      {/* ---------- launch edition: the number rolls as it scrolls in ---------- */}
      <ScrollScene as="section" className="h-edition" aria-labelledby="edition-title">
        <div className="h-edition-copy" data-reveal>
          <p className="eyebrow">Launch edition</p>
          <h2 id="edition-title">Every box has a number. You choose yours.</h2>
          <p>
            The first print run is {EDITION_SIZE} boxes of each game, and each one carries its own number on the lid.
            Your lucky number, your birthday, No. 1 if you&apos;re quick. Once a number is sold it&apos;s gone, and this
            edition will not be printed again.
          </p>
          <Link className="btn btn-line" href="/shop">Pick your number <span className="arrow" aria-hidden="true">→</span></Link>
        </div>
        <div className="h-edition-dial" aria-hidden="false">
          <span className="h-no">No.</span>
          <EditionDial to={EDITION_SIZE} />
          <span className="h-of">of {EDITION_SIZE}, then never again</span>
        </div>
      </ScrollScene>

      {/* ---------- journey teaser: three cards fan out as you scroll ---------- */}
      <ScrollScene as="section" className="h-journey" aria-labelledby="teaser-title">
        <div className="h-journey-cards" aria-hidden="true">
          <span className="hj-card hj-sketch"><Image src="/journey/sketch-last.png" alt="" width={210} height={332} /></span>
          <span className="hj-card hj-proto">LAST<br />LETTER</span>
          <span className="hj-card hj-final"><Image src="/cards/blurt-last.png" alt="" width={210} height={332} /></span>
        </div>
        <div className="h-journey-copy" data-reveal>
          <p className="eyebrow">The journey</p>
          <h2 id="teaser-title">From a napkin doodle to 230 printed boxes.</h2>
          <p>How two games went from a notebook in Bangalore to your table, with every wrong turn on the way.</p>
          <Link className="text-link" href="/journey">Read the journey</Link>
        </div>
      </ScrollScene>

      {/* ---------- game three: a face-down card. Point at it. ---------- */}
      <section className="h-next" aria-labelledby="next-title">
        <Tilt className="h-next-card" max={14}>
          <span className="h-next-back" aria-hidden="true">
            <b>?</b>
            <i>Not yet. Nice try.</i>
          </span>
        </Tilt>
        <div data-reveal>
          <p className="eyebrow">No. 03</p>
          <h2 id="next-title">A third game is in playtesting.</h2>
          <p>
            It&apos;s face down for now.{" "}
            <a className="text-link" href="mailto:nimisha@noisymoves.com?subject=Tell%20me%20about%20game%20three">Email me</a>{" "}
            if you&apos;d like to hear when it&apos;s ready.
          </p>
        </div>
      </section>
    </main>
  );
}
