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
        No.<span className="stamp-blank" aria-hidden="true" /><span className="stamp-of">of {EDITION_SIZE}</span>
      </span>
      <span className="stamp-foot">Every box is unique</span>
    </p>
  );
}
