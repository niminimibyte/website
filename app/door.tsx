import Image from "next/image";
import Link from "next/link";
import Tilt from "./fx/tilt";

type Props = {
  game: "blurt" | "blue";
  href: string;
  name: string;
  line: string;
  meta?: string;
  photo: string;
  photoAlt: string;
  /** Small links shown under the name (e.g. play, shop). */
  links?: { href: string; label: string }[];
  cta: string;
};

/**
 * A door into one game's world. It stays in the quiet house style until you point at it,
 * then it floods with that game's own colour and type: a preview of the page behind it.
 */
export default function Door({ game, href, name, line, meta, photo, photoAlt, links = [], cta }: Props) {
  return (
    <article className={`door door-${game}`} data-reveal>
      <Link href={href} className="door-cover" aria-label={`${cta}: ${name}`} />
      <div className="door-flood" aria-hidden="true" />
      <Tilt className="door-photo" max={7}>
        <Image src={photo} alt={photoAlt} width={800} height={600} sizes="(max-width: 860px) 90vw, 42vw" />
      </Tilt>
      <div className="door-text">
        <h3 className="door-name">
          <span className="door-name-house">{name}</span>
          <span className="door-name-brand" aria-hidden="true">{name}</span>
        </h3>
        <p className="door-line">{line}</p>
        {meta && <p className="door-meta">{meta}</p>}
        <p className="door-links">
          <span className="door-cta">{cta} <span className="arrow" aria-hidden="true">→</span></span>
          {links.map((l) => <Link key={l.href} href={l.href} className="door-link">{l.label}</Link>)}
        </p>
      </div>
    </article>
  );
}
