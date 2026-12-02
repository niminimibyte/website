"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { useCart } from "./cart-context";
import { gameNames, getProduct, rupees, type GameId } from "./products";

/** Slides in under the header after something is added, so the add feels real. */
export default function AddedPanel() {
  const { lastAdded, dismissAdded, count, subtotal } = useCart();
  const pathname = usePathname();

  useEffect(() => {
    if (!lastAdded) return;
    const t = setTimeout(dismissAdded, 6000);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && dismissAdded();
    window.addEventListener("keydown", onKey);
    return () => { clearTimeout(t); window.removeEventListener("keydown", onKey); };
  }, [lastAdded, dismissAdded]);

  // Leaving the page closes it.
  useEffect(() => dismissAdded(), [pathname, dismissAdded]);

  if (!lastAdded) return null;
  const p = getProduct(lastAdded.slug);
  if (!p) return null;
  const n = lastAdded.copies.length;

  return (
    <div className="added-panel" role="status" key={lastAdded.key}>
      <div className="added-thumb">
        <Image src={p.images[0].src.replace(".jpg", "-sm.jpg")} alt="" width={120} height={90} sizes="96px" />
      </div>
      <div className="added-text">
        <p className="added-title"><span className="added-check" aria-hidden="true">✓</span> Added to your cart</p>
        <p className="added-what">
          {n > 1 ? `${n} × ` : ""}{p.name}
          <span>
            {lastAdded.copies
              .map((c) => (Object.entries(c) as [GameId, number][]).map(([g, num]) => `${p.boxes.length > 1 ? gameNames[g] + " " : ""}No. ${num}`).join(" + "))
              .join(", ")}
          </span>
        </p>
        <p className="added-total">Cart: {count} {count === 1 ? "box" : "boxes"} · {rupees(subtotal)}</p>
      </div>
      <div className="added-actions">
        <Link className="btn" href="/cart">View cart</Link>
        <button type="button" className="btn-plain" onClick={dismissAdded}>Keep shopping</button>
      </div>
    </div>
  );
}
