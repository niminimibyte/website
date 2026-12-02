import type { Metadata } from "next";
import Image from "next/image";
import { JourneyEnd } from "./parts";
import LiveLetters from "../fx/live-letters";
import CardEvolution from "./card-evolution";

export const metadata: Metadata = {
  title: "Journey",
  description: "Pages from the notebook BLURT! and 50 Shades of Blue started in.",
};

// PLACEHOLDER CONTENT: notes and dates are made up so the layout can be judged.

/** Version C: notebook spreads with taped-in sketches, sticky notes and swatches. */
export default function Journey() {
  return (
    <main className="journey">
      <header className="j-head">
        <p className="eyebrow">The journey</p>
        <h1><LiveLetters text="From the sketchbook." /></h1>
        <p className="j-lede">Pages from the notebook both games started in. Mostly crossed out.</p>
      </header>

      <div className="sb">
        <article className="sb-spread" data-reveal>
          <div className="sb-page">
            <p className="sb-date">12 March 2024</p>
            <h2 className="sb-title">word game?? <s>LOST FOR WORDS</s> BLURT</h2>
            <p className="sb-note">rules: someone says a word. next person has to follow the card. too slow = keep the card</p>
            <p className="sb-note sb-small">ideas for cards: rhyme, last letter, longer, shorter, <s>opposite</s>, connect</p>
            <span className="sb-sticky">timer?? 5 sec too long. try 3</span>
          </div>
          <div className="sb-page">
            <figure className="sb-taped sb-tilt-r"><Image src="/journey/sketch-last.png" alt="Pencil sketch of the Last Letter card" width={210} height={332} /></figure>
            <figure className="sb-taped sb-tilt-l sb-second"><Image src="/journey/sketch-first.png" alt="Pencil sketch of the First Letter card" width={210} height={332} /></figure>
            <p className="sb-note sb-arrow">← faces?? make every card a character</p>
          </div>
        </article>

        <article className="sb-spread" data-reveal>
          <div className="sb-page">
            <p className="sb-date">18 January 2025</p>
            <h2 className="sb-title">paint shop idea!!</h2>
            <p className="sb-note">two blues that look the same and aren&apos;t. pairs game? name on the back so no arguing</p>
            <div className="sb-swatches">
              {["#97D1F4", "#89BCD2", "#9DDFF2", "#60BAEE", "#62A1D9", "#7BA3D5", "#568BD7", "#4B81D5"].map((c, i) => (
                <span key={c} style={{ background: c }}>{i === 2 ? "✗" : i === 5 ? "✓" : ""}</span>
              ))}
            </div>
            <p className="sb-note sb-small">140 printed. need 25. Frost vs Baby too close?</p>
          </div>
          <div className="sb-page">
            <figure className="sb-taped sb-tilt-l"><Image src="/journey/sketch-fsb.png" alt="Pencil sketch of the Halo card back" width={210} height={332} /></figure>
            <span className="sb-sticky sb-sticky-blue">gold foil for the back. ask printer about samples</span>
            <p className="sb-note sb-under">foil proofs: 1 too yellow · 2 too thin · 3 smudged · 4 ✓</p>
          </div>
        </article>

        <article className="sb-spread" data-reveal>
          <div className="sb-page">
            <p className="sb-date">2 September 2026</p>
            <h2 className="sb-title">print run</h2>
            <p className="sb-note">115 of each. number every lid. never reprint this edition.</p>
            <p className="sb-note sb-big">115 + 115 = 230 boxes</p>
          </div>
          <div className="sb-page">
            <figure className="sb-taped sb-photo sb-tilt-r"><Image src="/products/bundle-box-sm.jpg" alt="The two launch-edition boxes" width={800} height={600} /></figure>
            <p className="sb-note sb-under">they&apos;re real!!</p>
          </div>
        </article>
      </div>

      <CardEvolution />

      <JourneyEnd />
    </main>
  );
}
