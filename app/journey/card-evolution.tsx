"use client";

import Image from "next/image";
import { useState } from "react";
import ScrollScene from "../fx/scroll-scene";

/**
 * "How the cards changed": one sideways-scrolling row per game, oldest design on the left.
 * BLURT! shows card fronts, 50 Shades of Blue shows the card backs. Art is exported from her Figma files.
 */

type Art = { src?: string; alt: string };
type Stage = { name: string; when: string; note: string; cards: Art[]; now?: boolean };
type Track = { game: string; kind: string; tone: "blurt" | "blue"; stages: Stage[] };

const TRACKS: Track[] = [
  {
    game: "BLURT!",
    kind: "Card fronts",
    tone: "blurt",
    stages: [
      { name: "Lost for Words", when: "First", note: "Where it started, under a different name.", cards: [{ src: "/journey/evo/lfw-back.png", alt: "Lost for Words card back" }, { src: "/journey/evo/lfw-rhyme.png", alt: "Lost for Words Rhyme Time card" }] },
      { name: "Lost for Words", when: "Then", note: "Same name, now big and plain on orange.", cards: [{ src: "/journey/evo/lfw-orange.png", alt: "Orange Lost for Words card back with large plain lettering" }, { src: "/journey/evo/lfw-orange-rhyme.png", alt: "Plain RHYME card from the orange Lost for Words set" }] },
      { name: "BLURT!", when: "Then", note: "Renamed BLURT!, keeping the orange.", cards: [{ src: "/journey/evo/orange-back.png", alt: "Orange BLURT! card back" }, { src: "/journey/evo/orange-rhyme.png", alt: "Orange-era RHYME card" }] },
      { name: "BLURT!", when: "Then", note: "A busier try: a table full of faces.", cards: [{ src: "/journey/evo/crowd-back.png", alt: "Crowded BLURT! card back full of cartoon faces" }, { src: "/journey/evo/crowd-rhyme.png", alt: "Crowded RHYME card" }] },
      { name: "BLURT!", when: "Now", note: "The final cards. Every card got a character.", now: true, cards: [{ src: "/cards/blurt-first.png", alt: "The First Letter card today" }, { src: "/cards/blurt-achoo.png", alt: "The ACHOO! card today" }] },
    ],
  },
  {
    game: "50 Shades of Blue",
    kind: "Card backs",
    tone: "blue",
    stages: [
      { name: "Fifty Shades of Blue", when: "First", note: "The first back, all flowers.", cards: [{ src: "/journey/evo/fsb-first.png", alt: "The first Fifty Shades of Blue card back, a flower pattern" }] },
      { name: "Squint", when: "Renamed", note: "Renamed Squint, and the backs got eyes.", cards: [
        { src: "/journey/evo/squint-bold.png", alt: "Squint card back with bold lettering" },
        { src: "/journey/evo/squint-eyes.png", alt: "Squint card back with large centred eyes" },
        { src: "/journey/evo/squint-eyelids.png", alt: "Squint card back with coloured eyelids" },
        { src: "/journey/evo/squint-taper.png", alt: "Squint card back with a side colour edge" },
      ] },
      { name: "Fifty Shades of Blue", when: "Name back", note: "The old name came back. Waves, dots and foil were all tried.", cards: [
        { src: "/journey/evo/fsb-waves.png", alt: "Fifty Shades of Blue waves card back" },
        { src: "/journey/evo/fsb-dots.png", alt: "Fifty Shades of Blue dots card back" },
        { src: "/journey/evo/fsb-quiet.png", alt: "Fifty Shades of Blue quiet foil card back" },
      ] },
      { name: "50 Shades of Blue", when: "Now", note: "The gold-foil Halo back.", now: true, cards: [{ src: "/cards/fsb-back.png", alt: "The 50 Shades of Blue card back today" }] },
    ],
  },
];

const STEPS = TRACKS.flatMap((t) => t.stages.map((s, i) => ({ ...s, game: t.game, kind: t.kind, n: i + 1, of: t.stages.length })));

/**
 * One version per screen: scroll and the page steps through every design, oldest first,
 * BLURT! then 50 Shades of Blue, all in the neutral house style. Like the 25-shade walk.
 * Under reduced motion every version is listed in order.
 */
export default function CardEvolution() {
  const [i, setI] = useState(0);
  const s = STEPS[i];
  return (
    <ScrollScene as="section" mode="pin" className="jw" aria-labelledby="ev-title" style={{ height: `${STEPS.length * 70 + 100}vh` }}
      onProgress={(p) => setI(Math.min(STEPS.length - 1, Math.floor(p * STEPS.length)))}>
      <div className="jw-stick">
        <div className="jw-top">
          <h2 id="ev-title" className="jw-title">Every version, oldest first</h2>
          <p className="jw-count" aria-hidden="true">{String(i + 1).padStart(2, "0")} / {String(STEPS.length).padStart(2, "0")}</p>
        </div>
        <div className="jw-body" key={i}>
          <div className={`jw-cards jw-n${Math.min(s.cards.length, 4)}`}>
            {s.cards.map((c, j) => c.src && (
              <Image key={c.src} src={c.src} alt={c.alt} width={210} height={332} style={{ ["--j" as string]: j, ["--k" as string]: j - (s.cards.length - 1) / 2 }} />
            ))}
          </div>
          <div className="jw-text" aria-live="polite">
            <p className="jw-game">{s.game} <span>· {s.kind.toLowerCase()} · {s.n} of {s.of}</span></p>
            <h3 className="jw-name">{s.name}</h3>
            <p className="jw-when">{s.now ? "Now" : s.when}</p>
            <p className="jw-note">{s.note}</p>
          </div>
        </div>
        <ol className="jw-strip" aria-hidden="true">
          {STEPS.map((x, j) => <li key={j} data-on={j === i ? "" : undefined} data-done={j < i ? "" : undefined} data-split={j > 0 && STEPS[j - 1].game !== x.game ? "" : undefined} />)}
        </ol>
      </div>
      <ol className="jw-all">
        {STEPS.map((x, j) => (
          <li key={j}>
            <div className="jw-cards">{x.cards.map((c) => c.src && <Image key={c.src} src={c.src} alt={c.alt} width={210} height={332} />)}</div>
            <p className="jw-game">{x.game}</p><h3 className="jw-name">{x.name}</h3><p className="jw-note">{x.note}</p>
          </li>
        ))}
      </ol>
    </ScrollScene>
  );
}
