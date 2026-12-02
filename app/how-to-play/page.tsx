import type { Metadata } from "next";
import Door from "../door";
import LiveLetters from "../fx/live-letters";
import { getProduct } from "../products";

export const metadata: Metadata = {
  title: "How to play",
  description: "The rules of BLURT! and 50 Shades of Blue, every card explained, and a few house rules.",
};

/** The rules live inside each game's own page; this page is the way in, in the quiet house style. */
export default function HowToPlay() {
  const blurt = getProduct("blurt")!;
  const blue = getProduct("fifty-shades-of-blue")!;
  return (
    <main className="htp">
      <header className="htp-head">
        <p className="eyebrow">How to play</p>
        <h1><LiveLetters text="Learn it in two minutes." className="htp-line" /> <LiveLetters text="Argue about it all night." className="htp-line" /></h1>
        <p className="htp-lede">Each game&apos;s rules, every card, house rules and the questions people ask, on that game&apos;s own page.</p>
      </header>
      <div className="doors">
        <Door
          game="blurt"
          href="/blurt#how-to-play"
          name={blurt.name}
          line="Flip a card, blurt a word that fits it, don't hesitate. Eight kinds of card."
          meta={`${blurt.meta}`}
          photo="/products/blurt-fan-sm.jpg"
          photoAlt={blurt.images[1].alt}
          cta="BLURT! rules"
          links={[{ href: "/blurt#play", label: "Try a round first" }]}
        />
        <Door
          game="blue"
          href="/fifty-shades-of-blue#how-to-play"
          name={blue.name}
          line="Swap cards, squint, call a pair. The gold back settles every argument."
          meta={`${blue.meta}`}
          photo="/products/fsb-fan-sm.jpg"
          photoAlt={blue.images[1].alt}
          cta="50 Shades rules"
          links={[{ href: "/fifty-shades-of-blue#play", label: "Find the pair first" }]}
        />
      </div>
    </main>
  );
}
