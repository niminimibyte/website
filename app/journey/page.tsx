import type { Metadata } from "next";
import { JourneyEnd } from "./parts";
import LiveLetters from "../fx/live-letters";
import CardEvolution from "./card-evolution";

export const metadata: Metadata = {
  title: "Journey",
  description: "Every version of BLURT! and 50 Shades of Blue on the way to the box, and who makes them.",
};

export default function Journey() {
  return (
    <main className="journey">
      <header className="j-head">
        <p className="eyebrow">The journey</p>
        <h1><LiveLetters text="How they got here." /></h1>
        <p className="j-lede">Both games went through a lot of names and faces before they reached the box. Here&apos;s every version, oldest first.</p>
      </header>

      <CardEvolution />

      <JourneyEnd />
    </main>
  );
}
