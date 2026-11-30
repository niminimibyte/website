// PLACEHOLDER CONTENT: every date, number and story below is made up so the layouts can be judged.
// Nimisha will replace it with the real history before this goes live.

export type Visual = "napkin" | "proto" | "tally" | "swatches" | "art" | "foil" | "box" | "launch";
export type Stop = { date: string; title: string; text: string; visual: Visual };

export const stops: Stop[] = [
  { date: "March 2024", title: "A word game on a napkin", text: "A dinner in Indiranagar ran three hours late because we couldn't stop playing a made-up word game. I wrote the rules on a napkin before the bill came.", visual: "napkin" },
  { date: "June 2024", title: "Forty index cards and a marker", text: "The first BLURT! deck was index cards from a stationery shop on Commercial Street. Half the rules were crossed out by the end of the first week.", visual: "proto" },
  { date: "September 2024", title: "The first real playtest", text: "Nine friends, one living room, three rule changes before midnight. The three-second timer came from that night, because nobody would stop thinking.", visual: "tally" },
  { date: "January 2025", title: "A paint shop, and a second idea", text: "Standing in a hardware store holding two paint chips that looked identical and weren't. That was the whole idea for 50 Shades of Blue.", visual: "swatches" },
  { date: "May 2025", title: "Twenty-five blues out of 140", text: "I printed 140 blues and spent a month cutting them down to 25 that are fair, cruel, and still tell apart in daylight.", visual: "swatches" },
  { date: "October 2025", title: "The cards get faces", text: "After 31 playtests and six rewrites of the rules, BLURT! got its characters and 50 Shades got its Halo back.", visual: "art" },
  { date: "March 2026", title: "Four rounds of gold foil", text: "The first foil proofs were too yellow, then too thin, then smudged. The fourth round was the one.", visual: "foil" },
  { date: "September 2026", title: "115 numbered boxes each", text: "Signed off the print run: 115 boxes of each game, every lid numbered, never to be printed again.", visual: "box" },
  { date: "November 2026", title: "Out into the world", text: "The games launch, and the first boxes leave Bangalore for tables I'll never get to sit at.", visual: "launch" },
];

export const numbers: [string, string][] = [
  ["31", "playtests"],
  ["6", "rewrites of the rules"],
  ["140", "blues printed to find 25"],
  ["4", "rounds of foil proofs"],
];
