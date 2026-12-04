export const INSTAGRAM = "https://www.instagram.com/noisymoves/";

/** The Instagram handle with its glyph, for the footer and contact blocks. */
export default function InstaLink({ className = "" }: { className?: string }) {
  return (
    <a className={`insta ${className}`} href={INSTAGRAM} target="_blank" rel="noopener noreferrer">
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8">
        <rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4.2" /><circle cx="17.4" cy="6.6" r="1" fill="currentColor" stroke="none" />
      </svg>
      <span>@noisymoves</span>
    </a>
  );
}
