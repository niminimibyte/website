"use client";

import Image from "next/image";
import { useState } from "react";
import type { BoxModel } from "@/lib/vendor/box-viewer";
import Box3D from "./box-3d";

type Item = { kind: "3d"; model: BoxModel; label: string } | { kind: "photo"; src: string; alt: string; video?: string };

const LABEL: Record<BoxModel, string> = { blurt: "BLURT!", fsob: "Fifty Shades" };

/** The product gallery: the box in 3D first (one per game), then Nimisha's own photos and videos. */
export default function Gallery({ images, boxes = [] }: { images: { src: string; alt: string; video?: string }[]; boxes?: BoxModel[] }) {
  const [failed, setFailed] = useState<BoxModel[]>([]);
  const items: Item[] = [
    ...boxes.filter((b) => !failed.includes(b)).map((model) => ({ kind: "3d" as const, model, label: LABEL[model] })),
    ...images.map((img) => ({ kind: "photo" as const, ...img })),
  ];
  const [i, setI] = useState(0);
  const cur = items[Math.min(i, items.length - 1)];

  return (
    <div className="gallery">
      <div className={`gallery-main${cur.kind === "3d" ? " gallery-3d" : ""}`}>
        {cur.kind === "3d" ? (
          <Box3D key={cur.model} model={cur.model} onFail={() => { setFailed((f) => [...f, cur.model]); setI(0); }} />
        ) : cur.video ? (
          <video key={cur.video} className="gallery-video" src={cur.video} poster={cur.src} autoPlay muted loop playsInline preload="metadata" aria-label={cur.alt} />
        ) : (
          <Image src={cur.src} alt={cur.alt} width={1400} height={1400} priority sizes="(max-width: 860px) 100vw, 55vw" />
        )}
      </div>
      <div className="gallery-thumbs" role="group" aria-label="Views of the box">
        {items.map((it, n) =>
          it.kind === "3d" ? (
            <button key={`3d-${it.model}`} type="button" className={`thumb-3d thumb-3d-${it.model}`} aria-pressed={n === i} aria-label={`Turn the ${it.label} box in 3D`} onClick={() => setI(n)}>
              <span className="thumb-3d-badge">3D</span>
              {boxes.length > 1 && <span className="thumb-3d-name">{it.label}</span>}
            </button>
          ) : (
            <button key={`${it.src}-${n}`} type="button" className={it.video ? "thumb-video" : undefined} aria-pressed={n === i} aria-label={`${it.video ? "Video" : "Photo"}: ${it.alt}`} onClick={() => setI(n)}>
              <Image src={it.src.replace(".jpg", "-sm.jpg")} alt="" width={200} height={200} sizes="96px" />
              {it.video && <span className="thumb-play" aria-hidden="true">▶</span>}
            </button>
          ),
        )}
      </div>
    </div>
  );
}
