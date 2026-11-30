import EditionDial from "./edition-dial";
import HeroAlbum from "./hero-album";
import Image from "next/image";
import Link from "next/link";
import { getProduct, rupees } from "./products";
import { shades } from "./shades";
import { EDITION_SIZE } from "./stock";
import { Noise, Squiggle, Stamp } from "./marks";

const chain = [
  ["SMART", "rhyme"],
  ["FART", "connect"],
  ["GAS", "longer"],
  ["UNICORN", ""],
] as const;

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

      {/* ---------- the collection ---------- */}
      <section id="collection" className="collection" aria-labelledby="collection-title">
        <header className="section-head">
          <p className="eyebrow">The collection</p>
          <h2 id="collection-title">Two games out. One on the way.</h2>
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
          <li className="tile tile-next">
            <Link href="#next" className="tile-link">
              <span className="tile-photo tile-mystery" aria-hidden="true">
                <span className="mc mc1" />
                <span className="mc mc2" />
                <span className="mc mc3">?</span>
              </span>
              <span className="tile-no">No. 03 <i aria-hidden="true" /> In playtesting</span>
              <span className="tile-name">Untitled</span>
              <span className="tile-line">Another card game. Louder than it looks.</span>
              <span className="tile-foot"><span>Coming later</span><strong>Soon</strong></span>
            </Link>
          </li>
        </ol>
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

      {/* ---------- BLURT! ---------- */}
      <section id="games" className="feature feature-blurt" aria-labelledby="blurt-title">
        <Link className="feature-photo photo-soft" href="/shop/blurt" tabIndex={-1} aria-hidden="true">
          <Image src="/products/blurt-fan-sm.jpg" alt="" width={800} height={600} sizes="(max-width: 860px) 100vw, 50vw" />
        </Link>
        <div className="feature-copy">
          <p className="eyebrow"><span className="dot" /> No. 01 &middot; Word game</p>
          <h2 id="blurt-title">BLURT!</h2>
          <p className="feature-lead">Say the next word before you&apos;ve thought about it.</p>
          <p>
            Each card changes the rule for the next word: rhyme with it, start with its last letter, go longer, go
            shorter, go somewhere completely unrelated. Dark cards hit the whole table at once.
          </p>
          <ol className="chain" aria-label="An example round">
            {chain.map(([word, rule]) => (
              <li key={word}>
                <span className="chain-word">{word}</span>
                {rule && <span className="chain-rule">{rule}</span>}
              </li>
            ))}
          </ol>
          <div className="said">
            <p className="said-label">What players say</p>
            <p>That it&apos;s the simplest party game they own, and the one that gets the biggest laughs.</p>
          </div>
          <div className="feature-foot">
            <span>{blurt.meta}</span>
            <Link className="btn" href="/shop/blurt">Get BLURT! &middot; {rupees(blurt.price)}</Link>
          </div>
        </div>
      </section>

      {/* ---------- 50 Shades ---------- */}
      <section className="feature feature-blue" aria-labelledby="blue-title">
        <div className="feature-copy">
          <p className="eyebrow"><span className="dot" /> No. 02 &middot; Colour game</p>
          <h2 id="blue-title">50 Shades of Blue</h2>
          <p className="feature-lead">Twenty-five blues. Two of each. Good luck.</p>
          <p>
            Collect the pairs you think match, then flip them over. The gold-foiled backs carry each shade&apos;s
            name, and tell you whether your eyes were right. Get one wrong and you pick up more cards.
          </p>
          <ul className="swatches" aria-label="The 25 shades in the deck">
            {shades.map(([name, hex]) => (
              <li key={name} style={{ background: hex }} title={name}>
                <span>{name}</span>
              </li>
            ))}
          </ul>
          <div className="said">
            <p className="said-label">What players say</p>
            <p>That they hadn&apos;t played anything like it. Not a new twist on a game they knew, a new kind of game.</p>
          </div>
          <div className="feature-foot">
            <span>{blue.meta}</span>
            <Link className="btn" href="/shop/fifty-shades-of-blue">Get 50 Shades &middot; {rupees(blue.price)}</Link>
          </div>
        </div>
        <Link className="feature-photo photo-soft" href="/shop/fifty-shades-of-blue" tabIndex={-1} aria-hidden="true">
          <Image src="/products/fsb-fan-sm.jpg" alt="" width={800} height={600} sizes="(max-width: 860px) 100vw, 50vw" />
        </Link>
      </section>

      {/* ---------- watch ---------- */}
      <section className="watch" aria-labelledby="watch-title">
        <header className="section-head">
          <p className="eyebrow">At the table</p>
          <h2 id="watch-title">Watch a round</h2>
        </header>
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

      {/* ---------- next ---------- */}
      <section id="next" className="next" aria-labelledby="next-title">
        <div className="mystery" aria-hidden="true">
          <span className="mc mc1" />
          <span className="mc mc2" />
          <span className="mc mc3">?</span>
        </div>
        <div className="next-copy">
          <p className="eyebrow">No. 03</p>
          <h2 id="next-title">Game three is on the table.</h2>
          <p>
            It doesn&apos;t have a name yet, and I&apos;m not showing the cards until it plays the way I want.
            It&apos;s another card game, and it&apos;s louder than it looks.
          </p>
          <a className="text-link" href="mailto:nimisha@noisymoves.com?subject=Tell%20me%20about%20game%20three">
            Email me and I&apos;ll tell you when it&apos;s ready
          </a>
        </div>
      </section>

      {/* ---------- about ---------- */}
      <section id="about" className="about" aria-labelledby="about-title">
        {/* PLACEHOLDER: swap for Nimisha's photo */}
        <figure className="placeholder placeholder-photo"><span>Photo of Nimisha coming soon</span></figure>
        <div className="about-body">
          <p className="eyebrow">Who makes these</p>
          <h2 id="about-title">Hi, I&apos;m Nimisha.</h2>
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

      {/* ---------- contact ---------- */}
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
