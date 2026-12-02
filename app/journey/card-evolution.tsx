import Image from "next/image";
import HScroll from "../fx/h-scroll";

/**
 * "How the cards changed": one horizontal track per game, oldest design on the left.
 * BLURT! shows card fronts, 50 Shades of Blue shows the card backs. Art is exported from her Figma files.
 * A stage with no `src` renders a labelled placeholder card.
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

export default function CardEvolution() {
  return (
    <section className="ev" aria-labelledby="ev-title">
      <HScroll label="How the cards changed, oldest on the left">
        <div className="ev-head">
          <p className="eyebrow">How the cards changed</p>
          <h2 id="ev-title">Same games, a few names and faces ago.</h2>
          <p className="ev-hint" aria-hidden="true">Keep scrolling →</p>
        </div>
        <div className="ev-tracks">
          {TRACKS.map((t) => (
            <div key={t.game} className={`ev-track ev-${t.tone}`}>
              <p className="ev-game">
                <strong>{t.game}</strong> <span>{t.kind}</span>
              </p>
              <ol className="ev-line">
                {t.stages.map((s, i) => (
                  <li key={i} className={s.now ? "ev-stage ev-now" : "ev-stage"}>
                    <div className="ev-cards">
                      {s.cards.map((c, j) =>
                        c.src ? (
                          <Image key={j} src={c.src} alt={c.alt} width={210} height={332} style={{ ["--j" as string]: j }} />
                        ) : (
                          <span key={j} className="ev-ph" role="img" aria-label={c.alt}>
                            <b>{s.name}</b>
                            <small>artwork from Figma</small>
                          </span>
                        ),
                      )}
                    </div>
                    <p className="ev-when">{s.when}</p>
                    <h3 className="ev-name">{s.name}</h3>
                    <p className="ev-note">{s.note}</p>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </HScroll>
    </section>
  );
}
