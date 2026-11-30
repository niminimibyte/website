import type { Metadata } from "next";
import { numbers, stops } from "./data";
import { JourneyEnd, JourneySwitch, StopVisual } from "./parts";

export const metadata: Metadata = {
  title: "Journey",
  description: "How two card games went from a napkin in Bangalore to 230 numbered boxes.",
};

/** Version A: a scrolling timeline, one stop per milestone. */
export default function JourneyTimeline() {
  return (
    <main className="journey">
      <JourneySwitch current="timeline" />
      <header className="j-head">
        <p className="eyebrow">The journey</p>
        <h1>From a napkin to 230 numbered boxes.</h1>
        <p className="j-lede">Two and a half years, two games, and a lot of index cards. Here&apos;s how it went.</p>
      </header>

      <ol className="tl">
        {stops.map((s, i) => (
          <li key={s.title} className={`tl-stop ${i % 2 ? "tl-right" : "tl-left"}`}>
            <div className="tl-text">
              <time>{s.date}</time>
              <h2>{s.title}</h2>
              <p>{s.text}</p>
            </div>
            <div className="tl-pic"><StopVisual v={s.visual} /></div>
          </li>
        ))}
      </ol>

      <ul className="j-numbers">
        {numbers.map(([n, label]) => <li key={label}><strong>{n}</strong><span>{label}</span></li>)}
      </ul>

      <JourneyEnd />
    </main>
  );
}
