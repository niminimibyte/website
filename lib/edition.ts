/**
 * Launch edition sizes: boxes of both games are numbered 1 to 120. Kept per game so one can change on its own.
 * Kept out of the client-only stock module so server pages can read it.
 */
export const BOX_COUNTS = { blurt: 120, blue: 120 } as const;

/** The highest box number in any game. */
export const MAX_BOX = Math.max(...Object.values(BOX_COUNTS));
