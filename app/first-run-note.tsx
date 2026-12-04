import { EDITION_SIZE } from "./stock";

/** Fifty Shades of Blue: only the first 30 boxes are being made, so numbers go fast. */
export const FIRST_RUN = 30;
export default function FirstRunNote({ className = "" }: { className?: string }) {
  return (
    <aside className={`first-run ${className}`}>
      <strong>Only {FIRST_RUN} boxes in the first run.</strong>{" "}
      I&apos;m custom making just {FIRST_RUN} boxes of Fifty Shades of Blue to start. Choose your number from 1 to{" "}
      {EDITION_SIZE} now, before the first {FIRST_RUN} are gone.
    </aside>
  );
}
