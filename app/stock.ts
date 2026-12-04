/**
 * Launch edition: every box is numbered from 1 to 100, and each number is sold once.
 * Live taken numbers come from the order database: see useTakenNumbers in lib/stock.ts.
 */
export { BOX_COUNT as EDITION_SIZE } from "@/lib/edition";

/** Fifty Shades of Blue: only the first 30 boxes are being made to start. */
export const FIRST_RUN = 30;
