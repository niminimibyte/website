import Image from "next/image";

type Shot = { src: string; alt: string };

const blurt: Shot[] = [
  { src: "blurt-box", alt: "The BLURT! box with a fan of cards" },
  { src: "blurt-1", alt: "The BLURT! box among piles of cards" },
  { src: "blurt-fan", alt: "A fan of BLURT! cards" },
  { src: "blurt-2", alt: "A deck of BLURT! cards on a floor of cards" },
  { src: "blurt-row", alt: "A row of BLURT! cards" },
  { src: "blurt-3", alt: "The back of the BLURT! box on scattered cards" },
  { src: "blurt-scatter", alt: "BLURT! cards scattered on the table" },
];
const blue: Shot[] = [
  { src: "fsb-3", alt: "The back of the 50 Shades of Blue box on scattered shade cards" },
  { src: "fsb-fan", alt: "A fan of 50 Shades of Blue cards" },
  { src: "fsb-1", alt: "The 50 Shades of Blue box among piles of cards" },
  { src: "fsb-box", alt: "The 50 Shades of Blue box with a fan of cards" },
  { src: "fsb-scatter", alt: "50 Shades of Blue cards scattered on the table" },
  { src: "fsb-row", alt: "A row of blue shade cards" },
];

function Row({ shots, name, reverse }: { shots: Shot[]; name: string; reverse?: boolean }) {
  // The list is drawn twice so the strip can loop without a seam.
  return (
    <div className={`album-row${reverse ? " album-reverse" : ""}`} aria-label={name} role="group">
      <div className="album-track">
        {[0, 1].map((copy) =>
          shots.map((s, i) => (
            <figure className="album-photo" key={`${copy}-${s.src}`} aria-hidden={copy === 1}>
              <Image
                src={`/products/${s.src}-sm.jpg`}
                alt={copy === 1 ? "" : s.alt}
                width={800}
                height={600}
                sizes="(max-width: 860px) 60vw, 26vw"
                priority={copy === 0 && i < 3}
              />
            </figure>
          )),
        )}
      </div>
    </div>
  );
}

/** Two strips of photos drifting past like an album: BLURT! on top, 50 Shades of Blue below. */
export default function HeroAlbum() {
  return (
    <div className="album">
      <Row shots={blurt} name="BLURT! photos" />
      <Row shots={blue} name="50 Shades of Blue photos" reverse />
    </div>
  );
}
