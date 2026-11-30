/** "Noisy Moves" with letters that sit a little out of line, like a word that won't keep still. */
const tilt = [-4, 3, -2, 5, -3, 0, 2, -4, 3, -2];

export default function Wordmark({ className = "" }: { className?: string }) {
  let i = 0;
  return (
    <span className={`wordmark ${className}`} aria-label="Noisy Moves">
      {["Noisy", "Moves"].map((word) => (
        <span className="wordmark-word" key={word} aria-hidden="true">
          {word.split("").map((ch) => {
            const t = tilt[i++ % tilt.length];
            return (
              <span key={i} style={{ ["--t" as string]: `${t}deg`, ["--y" as string]: `${t / 3}px` }}>
                {ch}
              </span>
            );
          })}
        </span>
      ))}
    </span>
  );
}
