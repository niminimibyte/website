import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { shades } from "../shades";

export const metadata: Metadata = {
  title: "How to play",
  description: "The rules of BLURT! and 50 Shades of Blue, every card explained, and a few house rules.",
};

// DRAFT COPY: rules detail and house rules are placeholders written for review; Nimisha to confirm against the printed rule sheets.

const chain = [
  ["SMART", "rhyme"],
  ["FART", "connect"],
  ["GAS", "longer"],
  ["UNICORN", ""],
] as const;

const blurtCards: { name: string; art?: string; tone?: string; rule: string; eg: string }[] = [
  { name: "First Letter", art: "/cards/blurt-first.png", rule: "Your word starts with the same letter as the last word.", eg: "MANGO → MONKEY" },
  { name: "Last Letter", art: "/cards/blurt-last.png", rule: "Your word ends with the same letter as the last word.", eg: "CRICKET → WICKET" },
  { name: "Shorter", art: "/cards/blurt-shorter.png", rule: "Your word has fewer letters than the last one.", eg: "UMBRELLA → RAIN" },
  { name: "Rhyme", tone: "#f2a7d0", rule: "Your word rhymes with the last word.", eg: "CHAI → PIE" },
  { name: "Connect", tone: "#7cc7f2", rule: "Your word goes with the last one. The table decides if it's a stretch.", eg: "MONSOON → PUDDLE" },
  { name: "Disconnect", tone: "#b7e07a", rule: "Your word has nothing to do with the last word. Harder than it sounds.", eg: "DOSA → SATELLITE" },
  { name: "Longer", tone: "#ffb36b", rule: "Your word has more letters than the last one.", eg: "CAT → CATERPILLAR" },
  { name: "ACHOO!", art: "/cards/blurt-achoo.png", rule: "A dark card: everyone says “Bless you!” at once. Last one to say it takes the card.", eg: "Everyone, right now" },
];

export default function HowToPlay() {
  return (
    <main className="htp">
      <header className="htp-head">
        <p className="eyebrow">How to play</p>
        <h1>Learn it in two minutes. Argue about it all night.</h1>
        <nav className="htp-jump" aria-label="Games on this page">
          <a href="#blurt" className="htp-jump-blurt">BLURT!</a>
          <a href="#fifty-shades" className="htp-jump-blue">50 Shades of Blue</a>
        </nav>
      </header>

      {/* ---------- BLURT! ---------- */}
      <section id="blurt" className="htp-game htp-blurt" aria-labelledby="htp-blurt">
        <div className="htp-intro">
          <p className="eyebrow">No. 01 &middot; Word game &middot; 2–8 players &middot; 10 min</p>
          <h2 id="htp-blurt">BLURT!</h2>
          <p className="htp-lead">Say the next word before you&apos;ve thought about it.</p>
        </div>

        <ol className="htp-steps">
          <li><h3>Set up</h3><p>Shuffle the deck and put it face down in the middle. The youngest player says any word to start.</p></li>
          <li><h3>Flip a card</h3><p>The next player flips the top card and has three seconds to blurt a word that follows its rule.</p></li>
          <li><h3>Too slow?</h3><p>Hesitate, repeat a word, or say one that doesn&apos;t fit, and you keep the card. The table is the judge.</p></li>
          <li><h3>Win</h3><p>When the deck runs out, the player holding the fewest cards wins. Then everyone demands a rematch.</p></li>
        </ol>

        <div className="htp-example">
          <p className="htp-sub">A round looks like this</p>
          <ol className="chain" aria-label="An example round">
            {chain.map(([word, rule]) => (
              <li key={word}>
                <span className="chain-word">{word}</span>
                {rule && <span className="chain-rule">{rule}</span>}
              </li>
            ))}
          </ol>
        </div>

        <h3 className="htp-sub">Every card</h3>
        <ul className="htp-cards">
          {blurtCards.map((c) => (
            <li key={c.name}>
              {c.art ? (
                <Image src={c.art} alt={`The ${c.name} card`} width={210} height={332} />
              ) : (
                <span className="bm-css-card" style={{ ["--tone" as string]: c.tone }}><b>{c.name.toUpperCase()}</b><i aria-hidden="true" /></span>
              )}
              <h4>{c.name}</h4>
              <p>{c.rule}</p>
              <p className="htp-eg">{c.eg}</p>
            </li>
          ))}
        </ul>

        <div className="htp-extra">
          <div>
            <h3>House rules we like</h3>
            <ul>
              <li><strong>Lightning round:</strong> two seconds instead of three, once everyone&apos;s warmed up.</li>
              <li><strong>No English:</strong> any language counts, as long as someone at the table can check it.</li>
              <li><strong>Team BLURT:</strong> play in pairs and only one of you can answer.</li>
            </ul>
          </div>
          <div>
            <h3>Questions people ask</h3>
            <dl>
              <dt>Do names count?</dt><dd>Only if the whole table knows who you mean.</dd>
              <dt>Who decides if a connection works?</dt><dd>Everyone except the person who said it.</dd>
            </dl>
          </div>
        </div>
      </section>

      {/* ---------- 50 Shades of Blue ---------- */}
      <section id="fifty-shades" className="htp-game htp-blue" aria-labelledby="htp-blue">
        <div className="htp-intro">
          <p className="eyebrow">No. 02 &middot; Colour game &middot; 2–5 players &middot; 15–20 min</p>
          <h2 id="htp-blue">50 Shades of Blue</h2>
          <p className="htp-lead">Twenty-five blues. Two of each. Good luck.</p>
        </div>

        <ol className="htp-steps">
          <li><h3>Set up</h3><p>Shuffle all 50 cards. Deal five to each player, then lay five face up in a row in the middle.</p></li>
          <li><h3>Swap</h3><p>On your turn, swap one card from your hand with one from the row. Hold your cards up to the light if you must.</p></li>
          <li><h3>Call a pair</h3><p>Think two of yours match? Put them down and flip them. The gold foil back names the shade, so there&apos;s no arguing.</p></li>
          <li><h3>Win</h3><p>Right, and the pair is out of your hand. Wrong, and you draw two more. First to an empty hand wins.</p></li>
        </ol>

        <div className="htp-foil">
          <Image src="/cards/fsb-back.png" alt="The gold-foiled back of a 50 Shades of Blue card, showing the shade name Storm" width={210} height={332} />
          <div>
            <h3>The back is the answer key</h3>
            <p>
              Every card has the same gold-foiled back, with the name of its shade printed small in the corner. You only
              turn a card over when you call a pair, so nobody can cheat by peeking.
            </p>
            <Link className="text-link" href="/#play">Test your eyes on the home page</Link>
          </div>
        </div>

        <h3 className="htp-sub">All 25 shades</h3>
        <ul className="htp-shades">
          {shades.map(([name, hex]) => (
            <li key={name}><span style={{ background: hex }} /><b>{name}</b></li>
          ))}
        </ul>

        <div className="htp-extra">
          <div>
            <h3>House rules we like</h3>
            <ul>
              <li><strong>Daylight only:</strong> the warm lights in most living rooms make it much harder. That&apos;s either a bug or a feature.</li>
              <li><strong>Hard mode:</strong> deal seven cards each and keep only three face up.</li>
            </ul>
          </div>
          <div>
            <h3>Questions people ask</h3>
            <dl>
              <dt>Is it OK for colour-blind players?</dt><dd>It&apos;s tough. Play in teams and let them be the judge of every call.</dd>
              <dt>Are the colours the same in every box?</dt><dd>Yes. Every launch-edition deck is printed in the same run.</dd>
            </dl>
          </div>
        </div>
      </section>

      <section className="watch htp-watch" aria-labelledby="watch-title">
        <header className="section-head">
          <p className="eyebrow">At the table</p>
          <h2 id="watch-title">Watch a round</h2>
        </header>
        <div className="watch-grid">
          {/* PLACEHOLDER: swap these for real game-night videos */}
          <figure className="placeholder placeholder-video"><span>Video coming soon</span><figcaption>A table playing BLURT!</figcaption></figure>
          <figure className="placeholder placeholder-video"><span>Video coming soon</span><figcaption>Someone very sure two blues match</figcaption></figure>
        </div>
      </section>

      <p className="htp-shop">Ready to play? <Link className="text-link" href="/shop">Get the games</Link></p>
    </main>
  );
}
