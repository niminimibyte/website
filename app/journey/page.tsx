import type { Metadata } from "next";
import { JourneyEnd } from "./parts";
import LiveLetters from "../fx/live-letters";
import JourneyWalk, { BLUE_TRACK, BLURT_TRACK, WalkIntro } from "./card-evolution";
import Playtests from "./playtests";

export const metadata: Metadata = {
  title: "Journey",
  description: "Every version of BLURT! and Fifty Shades of Blue on the way to the box, the playtests that shaped them, and who makes them.",
};

export default function Journey() {
  return (
    <main className="journey">
      <header className="j-head">
        <p className="eyebrow">The journey</p>
        <h1><LiveLetters text="How they got here." /></h1>
        <p className="j-lede">Two games, two very different routes to the box. Each went through new names, new faces and a lot of playtesting before it was ready. Scroll through every version, oldest first, then see them being played.</p>
      </header>

      <WalkIntro track={BLURT_TRACK} />
      <JourneyWalk track={BLURT_TRACK} />

      <WalkIntro track={BLUE_TRACK} />
      <JourneyWalk track={BLUE_TRACK} />

      <Playtests />

      <JourneyEnd />
    </main>
  );
}
