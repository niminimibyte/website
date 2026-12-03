import type { Moment } from "./moments";

const MEEPLECON_B = "Playtesting at Meeplecon";
const MEEPLECON_F = "Playtesting at Meeplecon";
const EXPO = "Playtesting at a game expo";
const FRIENDS = "Playtesting with friends";
const SORTING = "Sorting the shades at home";
const ASSEMBLY = "Launch edition assembly line";

const clip = (name: string, alt: string, caption: string): Moment => ({ src: `/moments/${name}.mp4`, poster: `/moments/${name}.jpg`, video: true, alt, caption });
const photo = (name: string, alt: string, caption: string): Moment => ({ src: `/moments/${name}.jpg`, alt, caption });

/** Real moments from BLURT! and 50 Shades of Blue playtests, game nights and launch packing. Shuffled on every visit. */
export const moments: Moment[] = [
  // BLURT! clips
  clip("blurt-3739", "A player cracks up and points across the table", MEEPLECON_B),
  clip("blurt-3784", "A player drops her head on the table while another throws an arm up", MEEPLECON_B),
  clip("blurt-3755", "A player laughs and gestures, then her teammate doubles over", MEEPLECON_B),
  clip("blurt-3767", "A player in a yellow shirt bursts out laughing", MEEPLECON_B),
  clip("blurt-3775", "A player throws her hand up mid-argument", MEEPLECON_B),
  clip("blurt-3790", "A player throws her arm up after winning a round", MEEPLECON_B),
  clip("blurt-3700", "A player's jaw drops at a card", MEEPLECON_B),
  clip("blurt-3764", "Two players laugh while one makes his case", MEEPLECON_B),
  clip("blurt-3740", "A player covers his mouth trying not to laugh", MEEPLECON_B),
  clip("blurt-3794", "A player throws her hands out in disbelief", MEEPLECON_B),
  clip("blurt-3763", "Two players grin at each other across the table", MEEPLECON_B),
  clip("blurt-3768", "A player argues her answer with both hands", MEEPLECON_B),
  clip("blurt-3788", "Players slap their cards down at the same time", MEEPLECON_B),
  clip("blurt-3792", "A player slaps a card onto the table", MEEPLECON_B),
  // 50 Shades of Blue clips
  clip("fsb-3550", "A player leans in to compare two blue cards", EXPO),
  clip("fsb-3551", "Players sort blue cards across a crowded table", EXPO),
  clip("fsb-3552", "A player studies her blue cards closely", EXPO),
  clip("fsb-3729", "Kids and grown-ups crowd around a table of blue cards", MEEPLECON_F),
  clip("fsb-3731", "A boy reaches across the table for a card", MEEPLECON_F),
  clip("fsb-3732", "A player picks through the blue cards on the table", MEEPLECON_F),
  clip("fsb-3733", "A player in glasses breaks into a grin over his cards", MEEPLECON_F),
  clip("fsb-3734", "A player laughs out loud mid-round", MEEPLECON_F),
  clip("fsb-3738", "Two players race to grab cards", MEEPLECON_F),
  clip("fsb-4374", "Friends play 50 Shades of Blue at a cafe table", FRIENDS),
  clip("fsb-4252", "A home game of 50 Shades of Blue", FRIENDS),
  clip("fsb-3251", "Blue cards scattered across a bed", SORTING),
  clip("fsb-4523", "Boxes of 50 Shades of Blue decks ready to pack", ASSEMBLY),
  clip("fsb-4528", "Hands lay out launch edition decks for packing", ASSEMBLY),
  // BLURT! photos
  photo("blurt-3703s", "A player stares at a card in shock", MEEPLECON_B),
  photo("blurt-3705s", "A player waits for her turn", MEEPLECON_B),
  photo("blurt-3752s", "A player grins while laying down a card", MEEPLECON_B),
  photo("blurt-3766s", "A player smiles at the table", MEEPLECON_B),
  photo("blurt-3772s", "A player leans over her cards, thinking", MEEPLECON_B),
  photo("blurt-3774s", "Two players lean in, waiting for the answer", MEEPLECON_B),
  photo("blurt-3789s", "A player laughs as the round turns", MEEPLECON_B),
  photo("blurt-3793s", "A player beams as she plays a card", MEEPLECON_B),
  photo("blurt-4256s", "Friends playing BLURT! at home", FRIENDS),
  photo("blurt-4257s", "A table of friends mid-round of BLURT!", FRIENDS),
  // 50 Shades of Blue photos
  photo("fsb-3550s", "A player rests her chin in her hand, thinking", EXPO),
  photo("fsb-3551s", "Two players sort their cards", EXPO),
  photo("fsb-3552s", "A player holds her cards close", EXPO),
  photo("fsb-3732s", "A player picks a card from the table", MEEPLECON_F),
  photo("fsb-3733s", "A player smiles down at his cards", MEEPLECON_F),
  photo("fsb-3734s", "A player sorts his hand", MEEPLECON_F),
  photo("fsb-3738s", "Players reach across the table for cards", MEEPLECON_F),
  photo("fsb-3545s", "The 50 Shades of Blue stand at a game expo", EXPO),
  photo("fsb-3549s", "Blue cards laid out in a column", EXPO),
  photo("fsb-3515s", "Every shade of blue laid out across a long table", SORTING),
  photo("fsb-3521s", "A dining table covered in blue cards", SORTING),
  photo("fsb-4524s", "Stacks of 50 Shades of Blue decks in a box", ASSEMBLY),
  // Launch packing
  photo("boxes-4529", "Launch edition decks laid out in rows on a table", ASSEMBLY),
  photo("boxes-4531", "Packing launch edition orders at home", ASSEMBLY),
  photo("boxes-4532", "Hands sorting launch edition cards for packing", ASSEMBLY),
  photo("boxes-4560", "Launch edition decks lined up for packing", ASSEMBLY),
  photo("boxes-4587", "Rows of finished decks along the table", ASSEMBLY),
  photo("boxes-4616", "Finished launch edition decks set out on a table", ASSEMBLY),
  photo("boxes-4618", "BLURT! decks stacked and ready", ASSEMBLY),
];
