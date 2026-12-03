import EditionDial from "./edition-dial";
import Image from "next/image";
import Link from "next/link";
import { getProduct, rupees } from "./products";
import { EDITION_SIZE } from "./stock";
import Door from "./door";
import LiveLetters from "./fx/live-letters";
import ScrollScene from "./fx/scroll-scene";
import Tilt from "./fx/tilt";
import Waitlist from "./waitlist";
import Moments from "./moments";
import { moments } from "./moments-data";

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
          <LiveLetters text="Small games." className="h-line" />
          <LiveLetters text="Loud nights." className="h-line h-line-indent" />
        </h1>
        <div className="h-foot">
          <p className="h-lede" data-reveal>
            I make these games for the evenings that run late: everyone leaning in, laughing too loudly, nobody
            wanting to be the first to go home. I hope they find their way to your table.
          </p>
          <div className="h-actions" data-reveal>
            <a className="btn" href="#games">Meet the games <span className="arrow" aria-hidden="true">↓</span></a>
          </div>
        </div>
        <p className="h-scroll" aria-hidden="true"><span>Scroll</span></p>
      </ScrollScene>

      {/* ---------- the games: two doors, neutral until you point at one ---------- */}
      <section id="games" className="h-games" aria-labelledby="games-title">
        <header className="h-games-head" data-reveal>
          <h2 id="games-title">Two games. Pick a door.</h2>
          <p>
            One loud, one quiet. Point at a door to see what&apos;s behind it.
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

      {/* ---------- moments: five drifting frames from real game nights ---------- */}
      <section className="h-moments" aria-labelledby="moments-title">
        <header className="h-moments-head" data-reveal>
          <p className="eyebrow">Game nights</p>
          <h2 id="moments-title">What it looks like at the table.</h2>
          <p>Real people, real rounds, nobody posing. Tap a clip to hear it.</p>
        </header>
        <Moments pool={moments} />
      </section>

      {/* ---------- launch edition: the number rolls as it scrolls in ---------- */}
      <ScrollScene as="section" className="h-edition" aria-labelledby="edition-title">
        <div className="h-edition-copy" data-reveal>
          <p className="eyebrow">Launch edition</p>
          <h2 id="edition-title">A small first edition, numbered by hand.</h2>
          <p>
            I&apos;m printing very few copies of this launch edition. I label every box with its own number, from 1
            to {EDITION_SIZE}, and I pick and pack each one myself. Noisy Moves is a small business, and the people who
            back it first deserve that care. Choose your number: a birthday, a lucky one, or No. 1 if you&apos;re quick.
          </p>
          <Link className="btn btn-line" href="/shop">Pick your number <span className="arrow" aria-hidden="true">→</span></Link>
        </div>
        <div className="h-edition-dial" aria-hidden="false">
          <span className="h-no">No.</span>
          <EditionDial to={EDITION_SIZE} />
          <span className="h-of">of {EDITION_SIZE}, labelled by hand</span>
        </div>
      </ScrollScene>

      {/* ---------- journey teaser: three cards fan out as you scroll ---------- */}
      <ScrollScene as="section" className="h-journey" aria-labelledby="teaser-title">
        <div className="h-journey-cards" aria-hidden="true">
          <span className="hj-card hj-sketch"><Image src="/journey/evo/lfw-rhyme.png" alt="" width={210} height={332} /></span>
          <span className="hj-card hj-proto"><Image src="/journey/evo/orange-rhyme.png" alt="" width={210} height={332} /></span>
          <span className="hj-card hj-final"><Image src="/cards/blurt-first.png" alt="" width={210} height={332} /></span>
        </div>
        <div className="h-journey-copy" data-reveal>
          <p className="eyebrow">The journey</p>
          <h2 id="teaser-title">Same games, a few names and faces ago.</h2>
          <p>BLURT! started life as Lost for Words. 50 Shades of Blue was briefly called Squint. See every version on the way to the box.</p>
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
          <p>It&apos;s face down for now.</p>
          <Waitlist />
        </div>
      </section>
    </main>
  );
}
