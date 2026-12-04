"use client";

import { useBoxes } from "@/lib/stock";
import { FIRST_RUN } from "./stock";

/**
 * Live count of Fifty Shades of Blue boxes already ordered (sold online or in person), out of the
 * first run. Updates the moment a box sells, through the same live feed as the number picker.
 * Boxes only held in someone's checkout are not counted. Renders nothing until the count loads.
 */
export default function ReservedCount({ className = "" }: { className?: string }) {
  const { boxes } = useBoxes(["blue"]);
  if (!boxes) return null;
  const n = boxes.filter((b) => b.status === "sold_online" || b.status === "sold_in_person").length;
  const left = Math.max(0, FIRST_RUN - n);
  return (
    <span className={`reserved ${className}`} role="status" aria-live="polite">
      <span className="reserved-dot" aria-hidden="true" />
      <b>{n}</b>&nbsp;of {FIRST_RUN} reserved{n < FIRST_RUN ? `, ${left} left` : ""}
    </span>
  );
}
