import type { Moment } from "./moments";

const clip = (n: number, alt: string): Moment => ({ src: `/moments/blurt-${n}.mp4`, poster: `/moments/blurt-${n}.jpg`, video: true, alt });
const photo = (n: number, alt: string): Moment => ({ src: `/moments/boxes-${n}.jpg`, alt });

/** Real moments from BLURT! playtests and launch packing. The first five show first. */
export const moments: Moment[] = [
  clip(3739, "A player cracks up and points across the table"),
  clip(3784, "A player drops her head on the table while another throws an arm up"),
  clip(3755, "A player laughs and gestures, then her teammate doubles over"),
  clip(3767, "A player in a yellow shirt bursts out laughing"),
  photo(4529, "Launch edition decks laid out in rows on a table"),
  clip(3775, "A player throws her hand up mid-argument"),
  clip(3790, "A player throws her arm up after winning a round"),
  clip(3700, "A player's jaw drops at a card"),
  clip(3764, "Two players laugh while one makes his case"),
  photo(4616, "Finished launch edition decks set out on a table"),
  clip(3740, "A player covers his mouth trying not to laugh"),
  clip(3794, "A player throws her hands out in disbelief"),
  clip(3763, "Two players grin at each other across the table"),
  photo(4532, "Hands sorting launch edition cards for packing"),
  clip(3768, "A player argues her answer with both hands"),
  photo(4560, "Launch edition decks lined up for packing"),
];
