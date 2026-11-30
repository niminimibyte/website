import type { Metadata } from "next";
import Image from "next/image";
import { numbers } from "../data";
import { JourneyEnd, JourneySwitch } from "../parts";

export const metadata: Metadata = { title: "Journey: the life of one card" };

// PLACEHOLDER CONTENT: dates and stories are made up so the layout can be judged.
const life = [
  { date: "Mar 2024", title: "A napkin", text: "“Say a word that starts with the last letter.” Written in pen, between the dal and the bill.", kind: "napkin" },
  { date: "Jun 2024", title: "An index card", text: "Marker on a ₹2 card. It read LAST LETTER and nothing else.", kind: "index" },
  { date: "Sep 2024", title: "Played to death", text: "Bent corners, a chai ring and a tally of how often it caused a fight: eleven.", kind: "worn" },
  { date: "Jul 2025", title: "The first drawing", text: "Pencil first. The red character was a triangle for two weeks before it became a mouth.", kind: "sketch" },
  { date: "Feb 2026", title: "The print proof", text: "Crop marks, colour bars, and a red that came out pink on the first try.", kind: "proof" },
  { date: "Nov 2026", title: "In the box", text: "One of the cards in every launch-edition BLURT! box. Still causing fights.", kind: "final" },
] as const;

function Stage({ kind }: { kind: (typeof life)[number]["kind"] }) {
  if (kind === "napkin") return <span className="oc oc-napkin"><i>say a word that starts with the LAST LETTER of the last word!!</i></span>;
  if (kind === "index") return <span className="oc oc-index"><b>LAST<br />LETTER</b></span>;
  if (kind === "worn") return <span className="oc oc-index oc-worn"><b>LAST<br />LETTER</b><em>fights: IIII IIII I</em></span>;
  if (kind === "sketch") return <span className="oc"><Image src="/journey/sketch-last.png" alt="" width={210} height={332} /></span>;
  if (kind === "proof") return <span className="oc oc-proof"><Image src="/cards/blurt-last.png" alt="" width={210} height={332} /><i className="bars" /></span>;
  return <span className="oc oc-final"><Image src="/cards/blurt-last.png" alt="" width={210} height={332} /></span>;
}

/** Version B: follow one card, Last Letter, from a napkin to the box. */
export default function JourneyOneCard() {
  return (
    <main className="journey">
      <JourneySwitch current="one-card" />
      <header className="j-head">
        <p className="eyebrow">The journey</p>
        <h1>The life of one card.</h1>
        <p className="j-lede">Every card in BLURT! went through this. Here&apos;s Last Letter, from a napkin to your table. Scroll sideways.</p>
      </header>

      <ol className="oc-strip">
        {life.map((s, i) => (
          <li key={s.title}>
            <Stage kind={s.kind} />
            <span className="oc-step">{String(i + 1).padStart(2, "0")}</span>
            <time>{s.date}</time>
            <h2>{s.title}</h2>
            <p>{s.text}</p>
          </li>
        ))}
      </ol>

      <section className="oc-blue">
        <h2>And one blue.</h2>
        <ol className="oc-blue-row">
          <li><span className="oc-chip" style={{ background: "#0B537E" }} /><p>A paint chip, Jan 2025</p></li>
          <li><span className="oc-chip oc-chip-many">{["#0B537E", "#0C4871", "#204990", "#305FAF"].map((c) => <i key={c} style={{ background: c }} />)}</span><p>One of 140 test prints</p></li>
          <li><Image src="/journey/sketch-fsb.png" alt="" width={210} height={332} /><p>The Halo back, in pencil</p></li>
          <li><Image src="/cards/fsb-back.png" alt="" width={210} height={332} /><p>Storm, in gold foil</p></li>
        </ol>
      </section>

      <ul className="j-numbers">
        {numbers.map(([n, label]) => <li key={label}><strong>{n}</strong><span>{label}</span></li>)}
      </ul>
      <JourneyEnd />
    </main>
  );
}
