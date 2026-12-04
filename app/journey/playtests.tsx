"use client";

import { useEffect, useRef, useState } from "react";
import { useMotionOk } from "../fx/use-motion-ok";

/**
 * "Tested at the table": longer clips from convention playtests, grouped by event.
 * Each clip plays silently while it's on screen; tap the speaker for low-volume sound.
 */

type Clip = { src: string; poster: string; game: "BLURT!" | "Fifty Shades of Blue"; caption: string };
type Event = { name: string; note: string; clips: Clip[] };

const c = (name: string, game: Clip["game"], caption: string): Clip => ({ src: `/playtests/${name}.mp4`, poster: `/playtests/${name}.jpg`, game, caption });

export const EVENTS: Event[] = [
  {
    name: "Meeplecon",
    note: "A full day of strangers sitting down, playing round after round, and telling me exactly what they thought.",
    clips: [
      c("pt-blurt-3704", "BLURT!", "Too excited to stay seated"),
      c("pt-blurt-3763", "BLURT!", "The whole table in on it"),
      c("pt-blurt-3784", "BLURT!", "Leaning in for the next word"),
      c("pt-blurt-3773", "BLURT!", "Thinking fast"),
      c("pt-fsb-3733", "Fifty Shades of Blue", "Studying the pool"),
      c("pt-fsb-3738", "Fifty Shades of Blue", "Every hand on the table"),
      c("pt-fsb-3734", "Fifty Shades of Blue", "Spotted a pair"),
    ],
  },
  {
    name: "GAMX",
    note: "Our own stand, and a steady stream of people stopping by to see if their eyes could keep up.",
    clips: [c("pt-fsb-gamx", "Fifty Shades of Blue", "Strangers at our stand")],
  },
];

export default function Playtests() {
  return (
    <section className="pt" aria-labelledby="pt-title">
      <header className="jw-intro pt-head" data-reveal>
        <p className="eyebrow">Playtesting</p>
        <h2 id="pt-title">Tested at the table, again and again.</h2>
        <p>
          Every rule, card and colour on the way to the box was tried on real players first: friends at home, then
          strangers at game conventions. Whatever didn&apos;t make a table laugh, argue or lean in got changed. Here&apos;s
          some of what that looked like.
        </p>
      </header>
      {EVENTS.map((ev) => (
        <div key={ev.name} className="pt-event">
          <div className="pt-event-head" data-reveal>
            <h3>{ev.name}</h3>
            <p>{ev.note}</p>
          </div>
          <ol className="pt-grid">
            {ev.clips.map((cl) => <PlaytestClip key={cl.src} clip={cl} />)}
          </ol>
        </div>
      ))}
    </section>
  );
}

function PlaytestClip({ clip }: { clip: Clip }) {
  const ref = useRef<HTMLVideoElement>(null);
  const motionOk = useMotionOk();
  const [sound, setSound] = useState(false);

  useEffect(() => {
    const v = ref.current;
    if (!v || !motionOk) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) v.play().catch(() => {});
      else { v.pause(); setSound(false); }
    }, { threshold: 0.35 });
    io.observe(v);
    return () => io.disconnect();
  }, [motionOk]);

  useEffect(() => {
    const v = ref.current; if (!v) return;
    v.muted = !sound; v.volume = 0.3;
    if (sound) v.play().catch(() => {});
  }, [sound]);

  return (
    <li className="pt-clip" data-reveal>
      <div className="pt-frame">
        <video ref={ref} src={clip.src} poster={clip.poster} muted loop playsInline preload="none" controls={!motionOk} aria-label={`${clip.game}: ${clip.caption}`} />
        <button type="button" className="mo-snd pt-snd" aria-pressed={sound} aria-label={sound ? "Turn sound off" : "Play with sound"} onClick={() => setSound((s) => !s)} />
      </div>
      <p className="pt-cap"><span className={`pt-game ${clip.game === "BLURT!" ? "is-blurt" : "is-blue"}`}>{clip.game}</span> {clip.caption}</p>
    </li>
  );
}
