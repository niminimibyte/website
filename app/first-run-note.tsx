import { EDITION_SIZE, FIRST_RUN } from "./stock";
import ReservedCount from "./reserved-count";

export { FIRST_RUN };

/** Fifty Shades of Blue: only the first 30 boxes are being made, so numbers go fast. */
export default function FirstRunNote({ className = "" }: { className?: string }) {
  return (
    <aside className={`first-run ${className}`}>
      <strong>A first run of just {FIRST_RUN} boxes.</strong>
      <ReservedCount />
      I&apos;m making {FIRST_RUN} boxes of Fifty Shades of Blue to start, and they can carry any number from 1 to {EDITION_SIZE}. Pick yours now.
    </aside>
  );
}
