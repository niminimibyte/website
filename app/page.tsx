import Image from "next/image";
import Link from "next/link";
import { getProduct, rupees } from "./products";
import { shades } from "./shades";
import { EDITION_SIZE } from "./stock";

const chain = [
  ["SMART", "rhyme"],
  ["FART", "connect"],
  ["GAS", "longer"],
  ["UNICORN", ""],
] as const;

export default function Home() {
  const blurt = getProduct("blurt")!;
  const blue = getProduct("fifty-shades-of-blue")!;

  return (
    <main>
      <section className="hero">
        <div className="hero-copy">
          <h1>
            Small card games
            <br />
            for <span className="loud">loud</span> tables.
          </h1>
          <p className="lede">
            I&apos;m Nimisha, and Noisy Moves is where I make card games in Bengaluru.
            Two are printed and ready. A third is somewhere between my notebook and the playtest table.
          </p>
          <div className="hero-actions">
            <Link className="btn" href="/shop">Shop the games</Link>
            <Link className="text-link" href="#next">See what&apos;s next</Link>
          </div>
        </div>
        <div className="hero-photo">
          <Image
            src="/products/bundle-1.jpg"
            alt="BLURT! and 50 Shades of Blue cards spread out on a white table"
            width={2000}
            height={2000}
            priority
            sizes="(max-width: 860px) 100vw, 55vw"
          />
        </div>
      </section>

      <section className="edition" aria-labelledby="edition-title">
        <p className="edition-number" aria-hidden="true">No.<span>1&ndash;{EDITION_SIZE}</span></p>
        <div>
          <h2 id="edition-title">The launch edition is numbered. You pick your number.</h2>
          <p>
            There are {EDITION_SIZE} boxes of each game in this first print run, and every one has its own number on it.
            Want No. 7, or your birthday, or 100? Pick it in the shop before someone else does. Once a number is sold
            it&apos;s gone, and this edition won&apos;t be printed again.
          </p>
          <Link className="text-link" href="/shop">Pick your box</Link>
        </div>
      </section>

      <div id="games" className="games">
        <section className="game game-blurt" aria-labelledby="blurt-title">
          <div className="game-text">
            <h2 id="blurt-title" className="blurt-logo">BLURT!</h2>
            <p className="game-lead">Say the next word before you&apos;ve thought about it.</p>
            <p>
              Each card changes the rule for the next word: rhyme with it, start with its last letter,
              go longer, go shorter, go somewhere completely unrelated. Black cards hit everyone at once.
            </p>
            <ol className="chain" aria-label="An example round">
              {chain.map(([word, rule]) => (
                <li key={word}>
                  <span className="chain-word">{word}</span>
                  {rule && <span className="chain-rule">{rule}</span>}
                </li>
              ))}
            </ol>
            <p className="said">People who play it call it the simplest party game they own, and the one that gets the biggest laughs.</p>
            <p className="game-meta">2 to 8 players &middot; 14+ &middot; about 10 minutes</p>
            <div className="game-actions">
              <Link className="btn btn-light" href="/shop/blurt">Get BLURT! &middot; {rupees(blurt.price)}</Link>
            </div>
          </div>
          <Link className="game-photo" href="/shop/blurt" tabIndex={-1} aria-hidden="true">
            <Image src="/products/blurt-1-sm.jpg" alt="" width={1000} height={1000} sizes="(max-width: 860px) 100vw, 45vw" />
          </Link>
        </section>

        <section className="game game-blue" aria-labelledby="blue-title">
          <ul className="swatches" aria-label="The 25 shades in the deck">
            {shades.map(([name, hex]) => (
              <li key={name} style={{ background: hex }} title={name}>
                <span>{name}</span>
              </li>
            ))}
          </ul>
          <div className="blue-body">
            <h2 id="blue-title" className="blue-logo">
              <span>50 Shades</span> <em>of</em> <span>Blue</span>
            </h2>
            <div className="blue-cols">
              <p className="game-lead">Twenty-five blues. Two of each. Good luck.</p>
              <div>
                <p>
                  Collect the pairs you think match, then flip them over. The name on the back
                  tells you whether your eyes were right. Get one wrong and you pick up more cards.
                </p>
                <p>
                  Look along the strip above. Mist and Rain look close on a screen.
                  On the table, under a lamp, it gets worse.
                </p>
                <p className="said">
                  The thing playtesters say most: they hadn&apos;t played anything like it. Not a new twist on a game
                  they knew, a new kind of game.
                </p>
                <p className="game-meta">2 to 5 players &middot; 14+ &middot; 15 to 20 minutes</p>
                <div className="game-actions">
                  <Link className="btn btn-light" href="/shop/fifty-shades-of-blue">
                    Get 50 Shades &middot; {rupees(blue.price)}
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      <section className="watch" aria-labelledby="watch-title">
        <h2 id="watch-title">Watch a round</h2>
        <div className="watch-grid">
          {/* PLACEHOLDER: swap these for Nimisha's real game-night videos */}
          <figure className="placeholder placeholder-video">
            <span>Video coming soon</span>
            <figcaption>A table playing BLURT!</figcaption>
          </figure>
          <figure className="placeholder placeholder-video">
            <span>Video coming soon</span>
            <figcaption>Someone very sure two blues match</figcaption>
          </figure>
        </div>
      </section>

      <section id="next" className="next" aria-labelledby="next-title">
        <div className="mystery" aria-hidden="true">
          <span className="mystery-card c1" />
          <span className="mystery-card c2" />
          <span className="mystery-card c3">?</span>
        </div>
        <div className="next-copy">
          <h2 id="next-title">Game three is on the table.</h2>
          <p>
            It doesn&apos;t have a name yet, and I&apos;m not showing the cards until it plays the way I want.
            It&apos;s another card game, and it&apos;s louder than it looks.
          </p>
          <a
            className="text-link"
            href="mailto:nimisha@noisymoves.com?subject=Tell%20me%20about%20game%20three"
          >
            Email me and I&apos;ll tell you when it&apos;s ready
          </a>
        </div>
      </section>

      <section id="about" className="about" aria-labelledby="about-title">
        <div>
          <h2 id="about-title">Who makes these</h2>
          {/* PLACEHOLDER: swap for Nimisha's photo */}
          <figure className="placeholder placeholder-photo"><span>Photo of Nimisha coming soon</span></figure>
        </div>
        <div className="about-body">
          <p>
            I&apos;ve played games for as long as I can remember. Somewhere along the way I noticed the part I liked
            most wasn&apos;t winning. It was the table: people leaning in, shouting, laughing at each other, strangers
            ending the night as friends.
          </p>
          <p>
            Noisy Moves is me trying to cause that on purpose. I design the games, test them on anyone who&apos;ll sit
            down, and get them printed. If one of my games gives you a night like that, I&apos;ve done my job.
          </p>
          <p className="about-sign">Nimisha</p>
        </div>
      </section>

      <section id="contact" className="contact" aria-labelledby="contact-title">
        <h2 id="contact-title">Say hello</h2>
        <dl>
          <div>
            <dt>Orders and questions</dt>
            <dd><a href="mailto:help@noisymoves.com">help@noisymoves.com</a></dd>
          </div>
          <div>
            <dt>Shops, events and everything else</dt>
            <dd><a href="mailto:nimisha@noisymoves.com">nimisha@noisymoves.com</a></dd>
          </div>
        </dl>
      </section>
    </main>
  );
}
