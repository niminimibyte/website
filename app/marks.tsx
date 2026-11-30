/** Small hand-drawn marks that make up the Noisy Moves look. */

/** Three sound lines, like something just made a noise. */
export function Noise({ className = "" }: { className?: string }) {
  return (
    <svg className={`noise ${className}`} viewBox="0 0 28 24" aria-hidden="true" focusable="false">
      <path d="M4 7.5c2.2 2.6 2.2 6.4 0 9" />
      <path d="M10 4.5c4 4.2 4 10.8 0 15" />
      <path d="M16.5 1.8c5.6 5.6 5.6 14.8 0 20.4" />
    </svg>
  );
}

/** A loose underline, drawn in one go. */
export function Squiggle({ className = "" }: { className?: string }) {
  return (
    <svg className={`squiggle ${className}`} viewBox="0 0 220 24" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path d="M3 15c18-9 30 7 48-1s28-9 44 0 30 6 46-2 30-8 46 1 22 5 30 2" />
    </svg>
  );
}

/** A round rubber stamp with text running around the edge. */
export function Stamp({ text, big, className = "" }: { text: string; big: string; className?: string }) {
  return (
    <svg className={`stamp ${className}`} viewBox="0 0 200 200" aria-hidden="true" focusable="false">
      <defs>
        <path id="stamp-circle" d="M100 100m-74 0a74 74 0 1 1 148 0a74 74 0 1 1 -148 0" />
      </defs>
      <circle cx="100" cy="100" r="96" className="stamp-ring" />
      <circle cx="100" cy="100" r="52" className="stamp-ring" />
      <g className="stamp-spin">
        <text>
          <textPath href="#stamp-circle" textLength="462">{text}</textPath>
        </text>
      </g>
      <text x="100" y="96" textAnchor="middle" className="stamp-no">No.</text>
      <text x="100" y="124" textAnchor="middle" className="stamp-big">{big}</text>
    </svg>
  );
}
