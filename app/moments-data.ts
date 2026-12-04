import type { Moment } from "./moments";

const FRIENDS = "Playtesting with friends";
const SORTING = "Sorting the shades at home";
const ASSEMBLY = "Launch edition assembly line";

const clip = (name: string, alt: string, caption: string): Moment => ({ src: `/moments/${name}.mp4`, poster: `/moments/${name}.jpg`, video: true, alt, caption });
const photo = (name: string, alt: string, caption: string): Moment => ({ src: `/moments/${name}.jpg`, alt, caption });

/** Real moments from BLURT! and Fifty Shades of Blue playtests, game nights and launch packing. Shuffled on every visit. */
export const moments: Moment[] = [
  // BLURT! clips
  clip("blurt-3739", "A player cracks up and points across the table", "Playtesting at Meeplecon"),
  clip("blurt-3784", "A player drops her head on the table while another throws an arm up", "Someone just lost the round"),
  clip("blurt-3755", "A player laughs and gestures, then her teammate doubles over", "Nobody saw that word coming"),
  clip("blurt-3767", "A player in a yellow shirt bursts out laughing", "Too slow, and he knows it"),
  clip("blurt-3775", "A player throws her hand up mid-argument", "\"That doesn't even rhyme!\""),
  clip("blurt-3790", "A player throws her arm up after winning a round", "Round won"),
  clip("blurt-3700", "A player's jaw drops at a card", "Wait, what?"),
  clip("blurt-3764", "Two players laugh while one makes his case", "Arguing over one word"),
  clip("blurt-3740", "A player covers his mouth trying not to laugh", "Trying not to laugh"),
  clip("blurt-3794", "A player throws her hands out in disbelief", "\"How is that a word?\""),
  clip("blurt-3763", "Two players grin at each other across the table", "Grinning across the table"),
  clip("blurt-3768", "A player argues her answer with both hands", "Making her case"),
  clip("blurt-3788", "Players slap their cards down at the same time", "Same word, same second"),
  clip("blurt-3792", "A player slaps a card onto the table", "Card down, word out"),
  // Fifty Shades of Blue clips
  clip("fsb-3550", "A player leans in to compare two blue cards", "Playtesting at GAMX"),
  clip("fsb-3551", "Players sort blue cards across a crowded table", "Is that Denim or Cobalt?"),
  clip("fsb-3552", "A player studies her blue cards closely", "Squinting at the blues"),
  clip("fsb-3729", "Kids and grown-ups crowd around a table of blue cards", "Kids against grown-ups"),
  clip("fsb-3731", "A boy reaches across the table for a card", "Faster than the adults"),
  clip("fsb-3732", "A player picks through the blue cards on the table", "Hunting for the match"),
  clip("fsb-3733", "A player in glasses breaks into a grin over his cards", "Found it"),
  clip("fsb-3734", "A player laughs out loud mid-round", "Playtesting at Meeplecon"),
  clip("fsb-3738", "Two players race to grab cards", "Race to the right blue"),
  clip("fsb-4374", "Friends play Fifty Shades of Blue at a cafe table", FRIENDS),
  clip("fsb-4252", "A home game of Fifty Shades of Blue", FRIENDS),
  clip("fsb-3251", "Blue cards scattered across a bed", SORTING),
  clip("fsb-4523", "Boxes of Fifty Shades of Blue decks ready to pack", ASSEMBLY),
  clip("fsb-4528", "Hands lay out launch edition decks for packing", ASSEMBLY),
  // BLURT! photos
  photo("blurt-3703s", "A player stares at a card in shock", "The face of a missed word"),
  photo("blurt-3705s", "A player waits for her turn", "Waiting for her turn"),
  photo("blurt-3752s", "A player grins while laying down a card", "Grinning through the round"),
  photo("blurt-3766s", "A player smiles at the table", "One more round?"),
  photo("blurt-3772s", "A player leans over her cards, thinking", "Thinking too hard"),
  photo("blurt-3774s", "Two players lean in, waiting for the answer", "Waiting for the answer"),
  photo("blurt-3789s", "A player laughs as the round turns", "BLURT! at Meeplecon"),
  photo("blurt-3793s", "A player beams as she plays a card", "Called it"),
  photo("blurt-4256s", "Friends playing BLURT! at home", FRIENDS),
  photo("blurt-4257s", "A table of friends mid-round of BLURT!", FRIENDS),
  // Fifty Shades of Blue photos
  photo("fsb-3550s", "A player rests her chin in her hand, thinking", "Those two blues are not the same"),
  photo("fsb-3551s", "Two players sort their cards", "Sorting the shades"),
  photo("fsb-3552s", "A player holds her cards close", "Playing close to the chest"),
  photo("fsb-3732s", "A player picks a card from the table", "Picking the closest blue"),
  photo("fsb-3733s", "A player smiles down at his cards", "Quietly winning"),
  photo("fsb-3734s", "A player sorts his hand", "Playtesting at Meeplecon"),
  photo("fsb-3738s", "Players reach across the table for cards", "Every hand on the table"),
  photo("fsb-3545s", "The Fifty Shades of Blue stand at GAMX", "Our stand at GAMX"),
  photo("fsb-3549s", "Blue cards laid out in a column", "Lining up the shades"),
  photo("fsb-3515s", "Every shade of blue laid out across a long table", SORTING),
  photo("fsb-3521s", "A dining table covered in blue cards", SORTING),
  photo("fsb-4524s", "Stacks of Fifty Shades of Blue decks in a box", ASSEMBLY),
  // Launch packing
  photo("boxes-4529", "Launch edition decks laid out in rows on a table", ASSEMBLY),
  photo("boxes-4531", "Packing launch edition orders at home", ASSEMBLY),
  photo("boxes-4532", "Hands sorting launch edition cards for packing", ASSEMBLY),
  photo("boxes-4560", "Launch edition decks lined up for packing", ASSEMBLY),
  photo("boxes-4587", "Rows of finished decks along the table", ASSEMBLY),
  photo("boxes-4616", "Finished launch edition decks set out on a table", ASSEMBLY),
  photo("boxes-4618", "BLURT! decks stacked and ready", ASSEMBLY),
];
