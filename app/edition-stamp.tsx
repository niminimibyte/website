import StampNumber from "./stamp-number";
import type { GameId } from "./products";
import { BOX_COUNTS, MAX_BOX } from "./stock";

/**
 * The launch-edition tag: shows the box number in a handwriting style.
 * With `follow` it shows the number picked in the box picker on the page.
 * It takes its colours and font from the zone it sits in.
 */
export default function EditionStamp({ className = "", follow = false, game }: { className?: string; follow?: boolean; game?: GameId }) {
  const size = game ? BOX_COUNTS[game] : MAX_BOX;
  return (
    <p className={`stamp ${className}`}>
      <span className="stamp-top">Launch edition</span>
      <span className="stamp-no">
        <span className="sr-only">Numbered box, 1 to {size}. </span><span aria-hidden="true">No.</span><StampNumber follow={follow} max={size} /><span className="stamp-of" aria-hidden="true">of {size}</span>
      </span>
      <span className="stamp-foot">Every box is unique</span>
    </p>
  );
}
