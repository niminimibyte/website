import Image from "next/image";

/**
 * "How the cards changed": one horizontal track per game, oldest design on the left.
 * BLURT! shows card fronts, 50 Shades of Blue shows the card back. A stage with no `src` yet
 * renders a labelled placeholder card until the artwork is exported from Figma.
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
      { name: "Lost for Words", when: "First draft", note: "The first name, and the first go at the card rules.", cards: [{ alt: "An early Lost for Words card" }, { alt: "An early Lost for Words card" }] },
      { name: "Lost for Words", when: "Second pass", note: "Same name, a new look for the cards.", cards: [{ alt: "A second-pass Lost for Words card" }, { alt: "A second-pass Lost for Words card" }] },
      { name: "BLURT!", when: "Now", note: "A new name, and every card got a face.", now: true, cards: [{ src: "/cards/blurt-first.png", alt: "The First Letter card today" }, { src: "/cards/blurt-achoo.png", alt: "The ACHOO! card today" }] },
    ],
  },
  {
    game: "50 Shades of Blue",
    kind: "Card backs",
    tone: "blue",
    stages: [
      { name: "Fifty Shades of Blue", when: "The start", note: "Where it began.", cards: [{ alt: "The first Fifty Shades of Blue card back" }] },
      { name: "Squint", when: "A detour", note: "Renamed for a while.", cards: [{ alt: "The Squint card back" }] },
      { name: "50 Shades of Blue", when: "Now", note: "Back to the name it started with.", now: true, cards: [{ src: "/cards/fsb-back.png", alt: "The 50 Shades of Blue card back today" }] },
    ],
  },
];

export default function CardEvolution() {
  return (
    <section className="ev" aria-labelledby="ev-title">
      <div className="ev-head">
        <p className="eyebrow">How the cards changed</p>
        <h2 id="ev-title">Same games, a few names and faces ago.</h2>
      </div>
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
                      <Image key={j} src={c.src} alt={c.alt} width={210} height={332} />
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
    </section>
  );
}
