import { EDITION_SIZE, FIRST_RUN } from "./stock";
import ReservedCount from "./reserved-count";

export { FIRST_RUN };

/** Fifty Shades of Blue: only the first 30 boxes are being made, so numbers go fast. */
export default function FirstRunNote({ className = "" }: { className?: string }) {
  return (
    <aside className={`first-run ${className}`}>
      <strong>Only {FIRST_RUN} boxes in the first run.</strong>
      <ReservedCount />
      
      I&apos;m custom making just {FIRST_RUN} boxes of Fifty Shades of Blue to start. Choose your number from 1 to{" "}
      {EDITION_SIZE} now, before the first {FIRST_RUN} are gone.
    </aside>
  );
}
