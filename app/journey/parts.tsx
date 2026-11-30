import Image from "next/image";
import Link from "next/link";
import type { Visual } from "./data";

/** Small picture for each stop on the journey, built from the real card art and simple paper props. */
export function StopVisual({ v }: { v: Visual }) {
  switch (v) {
    case "napkin":
      return <span className="jv jv-napkin"><Image src="/journey/sketch-last.png" alt="" width={210} height={332} /></span>;
    case "proto":
      return <span className="jv jv-proto"><i>LAST<br />LETTER</i><i>RHYME</i><i>SHORTER</i></span>;
    case "tally":
      return <span className="jv jv-tally"><i>PLAYTEST #1</i><b>IIII IIII I</b><em>timer?? 3 sec!</em></span>;
    case "swatches":
      return <span className="jv jv-swatches">{["#97D1F4", "#89BCD2", "#60BAEE", "#62A1D9", "#4B81D5", "#305FAF", "#0E306D"].map((c) => <i key={c} style={{ background: c }} />)}</span>;
    case "art":
      return (
        <span className="jv jv-art">
          <Image src="/cards/blurt-first.png" alt="" width={210} height={332} />
          <Image src="/cards/blurt-achoo.png" alt="" width={210} height={332} />
          <Image src="/cards/fsb-8.png" alt="" width={210} height={332} />
        </span>
      );
    case "foil":
      return <span className="jv jv-foil"><Image src="/cards/fsb-back.png" alt="" width={210} height={332} /></span>;
    case "box":
      return <span className="jv jv-box"><Image src="/products/bundle-box-sm.jpg" alt="" width={800} height={600} /></span>;
    case "launch":
      return <span className="jv jv-launch"><b>No.</b><strong>001</strong><b>of 115</b></span>;
  }
}

/** Temporary switcher so the three layouts can be compared side by side. */
export function JourneySwitch({ current }: { current: "timeline" | "one-card" | "sketchbook" }) {
  const items = [
    ["timeline", "/journey", "A. Timeline"],
    ["one-card", "/journey/one-card", "B. The life of one card"],
    ["sketchbook", "/journey/sketchbook", "C. Sketchbook"],
  ] as const;
  return (
    <nav className="jswitch" aria-label="Journey layouts to compare">
      <span>Draft: three layouts to compare</span>
      {items.map(([id, href, label]) => (
        <Link key={id} href={href} aria-current={current === id ? "page" : undefined}>{label}</Link>
      ))}
    </nav>
  );
}

/** Nimisha's note and the contact details, shared by every version. */
export function JourneyEnd() {
  return (
    <>
      <section className="about" aria-labelledby="about-title">
        {/* PLACEHOLDER: a photo of the workspace or the first prototype deck */}
        <figure className="placeholder placeholder-photo"><span>Photo of the first prototype deck coming soon</span></figure>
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
    </>
  );
}
