"use client";

import { useEffect, useRef, useState } from "react";
import type { BoxModel } from "@/lib/vendor/box-viewer";

/**
 * Nimisha's 3D box (three.js, from her "noisy moves 3d boxes" package): drag to turn it.
 * Loads only when shown. If WebGL is missing or the textures fail, it calls onFail so the
 * gallery can fall back to a photo.
 */
export default function Box3D({ model, onFail }: { model: BoxModel; onFail: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"loading" | "ready">("loading");
  const fail = useRef(onFail);
  useEffect(() => { fail.current = onFail; }, [onFail]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let viewer: { dispose(): void } | null = null;
    let alive = true;
    import("@/lib/vendor/box-viewer")
      .then(({ createBoxViewer }) => {
        if (!alive) return;
        viewer = createBoxViewer(el, {
          model,
          assetsBase: new URL("/boxes/", window.location.href).href,
          preload: false,
          onStatus: ({ state }) => {
            if (state === "ready") setState("ready");
            if (state === "error") fail.current();
          },
        });
      })
      .catch(() => fail.current());
    return () => { alive = false; viewer?.dispose(); };
  }, [model]);

  return (
    <div className="box3d" data-state={state}>
      <div ref={ref} className="box3d-canvas" role="img" aria-label={`3D model of the ${model === "fsob" ? "Fifty Shades of Blue" : "BLURT!"} box. Drag to turn it.`} />
      <p className="box3d-hint" aria-hidden="true">{state === "loading" ? "Loading the box…" : "Drag to turn the box"}</p>
    </div>
  );
}
