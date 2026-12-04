import StampNumber from "./stamp-number";
import { EDITION_SIZE } from "./stock";

/**
 * The launch-edition tag: looks like the hand-written number label on the lid.
 * It takes its colours and font from the zone it sits in.
 */
export default function EditionStamp({ className = "" }: { className?: string }) {
  return (
    <p className={`stamp ${className}`}>
      <span className="stamp-top">Launch edition</span>
      <span className="stamp-no">
        <span className="sr-only">Numbered box, 1 to {EDITION_SIZE}. </span><span aria-hidden="true">No.</span><StampNumber /><span className="stamp-of" aria-hidden="true">of {EDITION_SIZE}</span>
      </span>
      <span className="stamp-foot">Every box is unique</span>
    </p>
  );
}
