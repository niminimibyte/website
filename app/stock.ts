import type { GameId } from "./products";

/**
 * Launch edition: every box is numbered from 1 to 115, and each number is sold once.
 *
 * TAKEN NUMBERS ARE A PLACEHOLDER FOR NOW. Before launch, these lists get replaced by the
 * live stock from the order backend (the admin page where Nimisha marks hand-sold boxes),
 * so a number disappears the moment it is ordered or sold in person.
 */
export const EDITION_SIZE = 115;

export const takenNumbers: Record<GameId, number[]> = {
  blurt: [],
  blue: [],
};

export const isTaken = (game: GameId, n: number) => takenNumbers[game].includes(n);
export const leftCount = (game: GameId) => EDITION_SIZE - takenNumbers[game].length;
