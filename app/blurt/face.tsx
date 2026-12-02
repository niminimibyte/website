"use client";

import { useEffect, useRef, useState } from "react";
import { finePointer, pointer, useMotionOk } from "../fx/use-motion-ok";

const SHOUTS = ["BANANA!", "MONSOON!", "AUNTY!", "UNICORN!", "DOSA!", "PENGUIN!", "KETCHUP!", "ACHOO!", "SCOOTER!", "PILLOW!"];

/**
 * The face from the BLURT! card back. Its eyes follow your cursor, it blinks now and then,
 * and if you poke it, it blurts a word.
 */
export default function BlurtFace() {
  const ref = useRef<SVGSVGElement>(null);
  const motionOk = useMotionOk();
  const [shout, setShout] = useState<{ word: string; key: number } | null>(null);
  const [blink, setBlink] = useState(false);

  useEffect(() => {
    const svg = ref.current;
    if (!svg || !motionOk) return;
    const pupils = Array.from(svg.querySelectorAll<SVGGElement>("[data-pupil]"));
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!finePointer()) return;
      pupils.forEach((p) => {
        const eye = p.parentElement!.querySelector("circle")!.getBoundingClientRect();
        const cx = eye.left + eye.width / 2, cy = eye.top + eye.height / 2;
        const dx = pointer.x - cx, dy = pointer.y - cy;
        const d = Math.hypot(dx, dy) || 1;
        const m = Math.min(11, d / 18);
        p.setAttribute("transform", `translate(${((dx / d) * m).toFixed(1)} ${((dy / d) * m).toFixed(1)})`);
      });
    };
    raf = requestAnimationFrame(tick);
    let t: ReturnType<typeof setTimeout>;
    const loop = () => {
      t = setTimeout(() => { setBlink(true); setTimeout(() => setBlink(false), 140); loop(); }, 2600 + Math.random() * 3200);
    };
    loop();
    return () => { cancelAnimationFrame(raf); clearTimeout(t); };
  }, [motionOk]);

  const poke = () => setShout({ word: SHOUTS[Math.floor(Math.random() * SHOUTS.length)], key: Date.now() });

  return (
    <button type="button" className={`bw-face${shout ? " is-shouting" : ""}${blink ? " is-blinking" : ""}`} onClick={poke} aria-label="Poke the BLURT! face">
      <svg ref={ref} viewBox="0 0 360 200" aria-hidden="true">
        {[90, 270].map((cx) => (
          <g key={cx} className="bw-eye">
            {[-40, -20, 0, 20, 40].map((a) => (
              <line key={a} x1={cx + Math.sin((a * Math.PI) / 180) * 50} y1={70 - Math.cos((a * Math.PI) / 180) * 50} x2={cx + Math.sin((a * Math.PI) / 180) * 64} y2={70 - Math.cos((a * Math.PI) / 180) * 64} className="bw-lash" />
            ))}
            <g className="bw-eyeball">
              <circle cx={cx} cy={84} r={36} className="bw-white" />
              <g data-pupil="">
                <circle cx={cx} cy={84} r={19} className="bw-iris" />
                <path d={`M${cx} ${84 - 15}Q${cx + 3} ${84 - 3} ${cx + 15} ${84}Q${cx + 3} ${84 + 3} ${cx} ${84 + 15}Q${cx - 3} ${84 + 3} ${cx - 15} ${84}Q${cx - 3} ${84 - 3} ${cx} ${84 - 15}Z`} className="bw-star" />
              </g>
            </g>
          </g>
        ))}
        <g className="bw-mouth">
          <path d="M40 150 Q180 128 320 146 Q322 168 300 172 Q180 186 60 174 Q38 170 40 150Z" className="bw-lips" />
          <path d="M66 156 Q180 142 296 154 L294 162 Q180 172 68 166Z" className="bw-teeth" />
          {Array.from({ length: 15 }, (_, i) => <line key={i} x1={80 + i * 14.5} y1={150 - Math.sin((i / 14) * Math.PI) * 6} x2={80 + i * 14.5} y2={166 - Math.sin((i / 14) * Math.PI) * 4} className="bw-gap" />)}
        </g>
      </svg>
      {shout && (
        <span className="bw-shout" key={shout.key} onAnimationEnd={() => setShout(null)} aria-live="polite">{shout.word}</span>
      )}
      <span className="bw-poke" aria-hidden="true">poke me</span>
    </button>
  );
}
