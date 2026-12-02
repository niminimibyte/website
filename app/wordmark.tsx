/** "Noisy Moves", set plainly on one line. Each letter is its own span so it can jiggle on hover. */
export default function Wordmark({ className = "" }: { className?: string }) {
  const text = "Noisy Moves";
  return (
    <span className={`wordmark ${className}`} aria-label={text}>
      {Array.from(text).map((ch, i) => (
        <span key={i} aria-hidden="true" style={{ ["--i" as string]: i }}>{ch === " " ? "\u00a0" : ch}</span>
      ))}
    </span>
  );
}
