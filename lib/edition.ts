/**
 * Launch edition sizes: BLURT! boxes are numbered 1 to 100, Fifty Shades of Blue boxes 1 to 120.
 * Kept out of the client-only stock module so server pages can read it.
 */
export const BOX_COUNTS = { blurt: 100, blue: 120 } as const;

/** The highest box number in any game. */
export const MAX_BOX = Math.max(...Object.values(BOX_COUNTS));
