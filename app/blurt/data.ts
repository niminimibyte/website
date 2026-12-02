// DRAFT COPY (carried over from How to play): rules detail and house rules were written for review; Nimisha to confirm against the printed rule sheets.

export const chain = [
  ["SMART", "rhyme"],
  ["FART", "connect"],
  ["GAS", "longer"],
  ["UNICORN", ""],
] as const;

export const steps = [
  ["Set up", "Shuffle the deck and put it face down in the middle. The youngest player says any word to start."],
  ["Flip a card", "The next player flips the top card and has three seconds to blurt a word that follows its rule."],
  ["Too slow?", "Hesitate, repeat a word, or say one that doesn't fit, and you keep the card. The table is the judge."],
  ["Win", "When the deck runs out, the player holding the fewest cards wins. Then everyone demands a rematch."],
] as const;

export const blurtCards: { name: string; art?: string; tone?: string; rule: string; eg: string }[] = [
  { name: "First Letter", art: "/cards/blurt-first.png", rule: "Your word starts with the same letter as the last word.", eg: "MANGO → MONKEY" },
  { name: "Last Letter", art: "/cards/blurt-last.png", rule: "Your word ends with the same letter as the last word.", eg: "CRICKET → WICKET" },
  { name: "Shorter", art: "/cards/blurt-shorter.png", rule: "Your word has fewer letters than the last one.", eg: "UMBRELLA → RAIN" },
  { name: "Rhyme", tone: "#f2a7d0", rule: "Your word rhymes with the last word.", eg: "CHAI → PIE" },
  { name: "Connect", tone: "#7cc7f2", rule: "Your word goes with the last one. The table decides if it's a stretch.", eg: "MONSOON → PUDDLE" },
  { name: "Disconnect", tone: "#b7e07a", rule: "Your word has nothing to do with the last word. Harder than it sounds.", eg: "DOSA → SATELLITE" },
  { name: "Longer", tone: "#ffb36b", rule: "Your word has more letters than the last one.", eg: "CAT → CATERPILLAR" },
  { name: "ACHOO!", art: "/cards/blurt-achoo.png", rule: "A dark card: everyone says “Bless you!” at once. Last one to say it takes the card.", eg: "Everyone, right now" },
];

export const houseRules = [
  ["Lightning round", "two seconds instead of three, once everyone's warmed up."],
  ["No English", "any language counts, as long as someone at the table can check it."],
  ["Team BLURT", "play in pairs and only one of you can answer."],
] as const;

export const faq = [
  ["Do names count?", "Only if the whole table knows who you mean."],
  ["Who decides if a connection works?", "Everyone except the person who said it."],
] as const;
