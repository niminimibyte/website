"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import ScrollScene from "../fx/scroll-scene";

/**
 * "How the cards changed": one pinned scroll walk per game, oldest design first.
 * BLURT! shows card fronts, Fifty Shades of Blue shows the card backs. Art is exported from her Figma files.
 */

type Art = { src?: string; alt: string };
type Stage = { name: string; when: string; note: string[]; cards: Art[]; now?: boolean };
export type Track = { id: string; game: string; kind: string; title: string; intro: string; stages: Stage[] };

export const BLURT_TRACK: Track = {
  id: "blurt",
  game: "BLURT!",
  kind: "Card fronts",
  title: "BLURT!, from Lost for Words to the box",
  intro:
    "BLURT! is a word game where a rule card changes how you're allowed to answer: rhyme it, start with the same letter, sneeze it out. It began under a different name and went through five looks before it reached the box, and every one of them was played to death first.",
  stages: [
    {
      name: "Lost for Words", when: "First",
      note: ["Where it started, under a different name.", "Soft cream cards with a hand-drawn border and curly lettering. The rule cards were called modifiers, and each one explained itself with an example, like purple to turtle."],
      cards: [{ src: "/journey/evo/lfw-back.png", alt: "Lost for Words card back" }, { src: "/journey/evo/lfw-rhyme.png", alt: "Lost for Words Rhyme Time card" }],
    },
    {
      name: "Lost for Words", when: "Then",
      note: ["Same name, now big and plain on orange.", "The decoration went and the words got loud: tall condensed letters, one bold colour, and a quote mark for a logo. Each rule card shrank to a single word."],
      cards: [{ src: "/journey/evo/lfw-orange.png", alt: "Orange Lost for Words card back with large plain lettering" }, { src: "/journey/evo/lfw-orange-rhyme.png", alt: "Plain RHYME card from the orange Lost for Words set" }],
    },
    {
      name: "BLURT!", when: "Then",
      note: ["Renamed BLURT!, keeping the orange.", "The new name says what actually happens at the table: someone shouts the word out before they can stop themselves. The quote mark became an exclamation mark."],
      cards: [{ src: "/journey/evo/orange-back.png", alt: "Orange BLURT! card back" }, { src: "/journey/evo/orange-rhyme.png", alt: "Orange-era RHYME card" }],
    },
    {
      name: "BLURT!", when: "Then",
      note: ["A busier try: a table full of faces.", "Bright blue cards covered in cartoon players mid-shout, mid-panic and mid-sulk. Loud and full of energy, with the rule word in a big speech bubble."],
      cards: [{ src: "/journey/evo/crowd-back.png", alt: "Crowded BLURT! card back full of cartoon faces" }, { src: "/journey/evo/crowd-rhyme.png", alt: "Crowded RHYME card" }],
    },
    {
      name: "BLURT!", when: "Now",
      note: ["The final cards. Every card got a character.", "Each rule now has its own colour and its own little creature acting it out, so you know what a card asks for before you've read it. This is the deck in the box."],
      now: true,
      cards: [{ src: "/cards/blurt-first.png", alt: "The First Letter card today" }, { src: "/cards/blurt-achoo.png", alt: "The ACHOO! card today" }],
    },
  ],
};

export const BLUE_TRACK: Track = {
  id: "blue",
  game: "Fifty Shades of Blue",
  kind: "Card backs",
  title: "Fifty Shades of Blue, and a detour called Squint",
  intro:
    "The fronts of Fifty Shades of Blue were always the blues themselves, 25 shades with two of each. So all the design went into the back, the side everyone stares at while you play. It took four goes, one change of name and a lot of squinting players to get it right.",
  stages: [
    {
      name: "Fifty Shades of Blue", when: "First",
      note: ["The first back, all flowers.", "A pale cream card with a fine blue floral pattern and thin capital letters."],
      cards: [{ src: "/journey/evo/fsb-first.png", alt: "The first Fifty Shades of Blue card back, a flower pattern" }],
    },
    {
      name: "Squint", when: "Renamed",
      note: ["Renamed Squint, and the backs got eyes.", "Squint is what everyone does at the table, so it became the name for a while. The backs tried heavy mirrored lettering, big centred eyes, coloured eyelids and a strip of colour down one side."],
      cards: [
        { src: "/journey/evo/squint-bold.png", alt: "Squint card back with bold lettering" },
        { src: "/journey/evo/squint-eyes.png", alt: "Squint card back with large centred eyes" },
        { src: "/journey/evo/squint-eyelids.png", alt: "Squint card back with coloured eyelids" },
        { src: "/journey/evo/squint-taper.png", alt: "Squint card back with a side colour edge" },
      ],
    },
    {
      name: "Fifty Shades of Blue", when: "Name back",
      note: ["The old name came back. Waves, dots and foil were all tried.", "Swirling blue waves, a grid of blue dots, and a near-empty white card with a thin gold line drawing. The gold line was the one that stuck."],
      cards: [
        { src: "/journey/evo/fsb-waves.png", alt: "Fifty Shades of Blue waves card back" },
        { src: "/journey/evo/fsb-dots.png", alt: "Fifty Shades of Blue dots card back" },
        { src: "/journey/evo/fsb-quiet.png", alt: "Fifty Shades of Blue quiet foil card back" },
      ],
    },
    {
      name: "Fifty Shades of Blue", when: "Now",
      note: ["The gold-foil Halo back.", "Two overlapping circles, the matching pair, in gold foil on deep navy. Every card also carries its code name on the back, so a challenged pair can be settled by flipping both cards."],
      now: true,
      cards: [{ src: "/cards/fsb-back.png", alt: "The Fifty Shades of Blue card back today" }],
    },
  ],
};

/** How long after the page opens to ignore scroll changes, so a scroll-to-top on arrival can't flip through the cards. */
const SETTLE_MS = 900;

/**
 * One version per screen: scroll and the walk steps through every design of one game, oldest first.
 * Under reduced motion every version is listed in order.
 */
export default function JourneyWalk({ track }: { track: Track }) {
  const [i, setI] = useState(0);
  const latest = useRef(0);
  const ready = useRef(false);
  const steps = track.stages;
  const s = steps[i];
  const titleId = `jw-${track.id}-title`;

  useEffect(() => {
    const t = setTimeout(() => { ready.current = true; setI(latest.current); }, SETTLE_MS);
    return () => clearTimeout(t);
  }, []);

  const onProgress = (p: number) => {
    latest.current = Math.min(steps.length - 1, Math.floor(p * steps.length));
    if (ready.current) setI(latest.current);
  };

  return (
    <ScrollScene as="section" mode="pin" className={`jw jw-${track.id}`} aria-labelledby={titleId} style={{ height: `${steps.length * 80 + 100}vh` }} onProgress={onProgress}>
      <div className="jw-stick">
        <div className="jw-top">
          <h2 id={titleId} className="jw-title">{track.game} <span>· {track.kind.toLowerCase()}</span></h2>
          <p className="jw-count" aria-hidden="true">{String(i + 1).padStart(2, "0")} / {String(steps.length).padStart(2, "0")}</p>
        </div>
        <div className="jw-body" key={i}>
          <div className={`jw-cards jw-n${Math.min(s.cards.length, 4)}`}>
            {s.cards.map((c, j) => c.src && (
              <Image key={c.src} src={c.src} alt={c.alt} width={210} height={332} style={{ ["--j" as string]: j, ["--k" as string]: j - (s.cards.length - 1) / 2 }} />
            ))}
          </div>
          <div className="jw-text" aria-live="polite">
            <p className="jw-game">{track.game} <span>· {i + 1} of {steps.length}</span></p>
            <h3 className="jw-name">{s.name}</h3>
            <p className="jw-when">{s.now ? "Now" : s.when}</p>
            <p className="jw-note">{s.note[0]}</p>
            {s.note.slice(1).map((n) => <p key={n} className="jw-more">{n}</p>)}
          </div>
        </div>
        <ol className="jw-strip" aria-hidden="true">
          {steps.map((_, j) => <li key={j} data-on={j === i ? "" : undefined} data-done={j < i ? "" : undefined} />)}
        </ol>
      </div>
      <ol className="jw-all">
        {steps.map((x, j) => (
          <li key={j}>
            <div className="jw-cards">{x.cards.map((c) => c.src && <Image key={c.src} src={c.src} alt={c.alt} width={210} height={332} />)}</div>
            <p className="jw-game">{track.game} · {x.now ? "Now" : x.when}</p><h3 className="jw-name">{x.name}</h3>
            {x.note.map((n) => <p key={n} className="jw-note">{n}</p>)}
          </li>
        ))}
      </ol>
    </ScrollScene>
  );
}

/** The head of one game's walk: a short write-up before the scrolling starts. */
export function WalkIntro({ track }: { track: Track }) {
  return (
    <header className={`jw-intro jw-intro-${track.id}`} data-reveal>
      <p className="eyebrow">{track.game} · {track.stages.length} versions</p>
      <h2>{track.title}</h2>
      <p>{track.intro}</p>
    </header>
  );
}
