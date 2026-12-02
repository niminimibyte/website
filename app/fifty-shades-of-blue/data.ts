// DRAFT COPY (carried over from How to play): rules detail and house rules were written for review; Nimisha to confirm against the printed rule sheets.

export const steps = [
  ["Set up", "Shuffle all 50 cards. Deal five to each player, then lay five face up in a row in the middle."],
  ["Swap", "On your turn, swap one card from your hand with one from the row. Hold your cards up to the light if you must."],
  ["Call a pair", "Think two of yours match? Put them down and flip them. The gold foil back names the shade, so there's no arguing."],
  ["Win", "Right, and the pair is out of your hand. Wrong, and you draw two more. First to an empty hand wins."],
] as const;

export const houseRules = [
  ["Daylight only", "the warm lights in most living rooms make it much harder. That's either a bug or a feature."],
  ["Hard mode", "deal seven cards each and keep only three face up."],
] as const;

export const faq = [
  ["Is it OK for colour-blind players?", "It's tough. Play in teams and let them be the judge of every call."],
  ["Are the colours the same in every box?", "Yes. Every launch-edition deck is printed in the same run."],
] as const;
