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

export const houseRules = [
  ["Lightning round", "two seconds instead of three, once everyone's warmed up."],
  ["No English", "any language counts, as long as someone at the table can check it."],
  ["Team BLURT", "play in pairs and only one of you can answer."],
] as const;

export const faq = [
  ["Do names count?", "Only if the whole table knows who you mean."],
  ["Who decides if a connection works?", "Everyone except the person who said it."],
] as const;
