"use client";

import Image from "next/image";
import { useState } from "react";

export default function Gallery({ images }: { images: { src: string; alt: string }[] }) {
  const [i, setI] = useState(0);
  return (
    <div className="gallery">
      <div className="gallery-main">
        <Image src={images[i].src} alt={images[i].alt} width={2000} height={2000} priority sizes="(max-width: 860px) 100vw, 55vw" />
      </div>
      <div className="gallery-thumbs" role="group" aria-label="More photos">
        {images.map((img, n) => (
          <button key={img.src} type="button" aria-pressed={n === i} aria-label={`Photo ${n + 1}: ${img.alt}`} onClick={() => setI(n)}>
            <Image src={img.src.replace(".jpg", "-sm.jpg")} alt="" width={160} height={160} sizes="96px" />
          </button>
        ))}
      </div>
    </div>
  );
}
