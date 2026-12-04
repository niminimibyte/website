// Rules shortened from the printed rule cards (Nimisha's PDF, 2 Dec 2026).

export const goal = "Find two cards of exactly the same shade, and be the first with an empty hand. That's all we're saying.";

/** A few hints for the game page. The full rules stay in the box. */
export const hints: { title: string; line: string }[] = [
  { title: "Two of each", line: "Twenty-five blues, two of every one. Some pairs jump out at you. Most don't." },
  { title: "Nothing is safe", line: "Not the cards on the table, and not the ones in your hand." },
  { title: "Trust, then check", line: "Think someone's pair is a lie? Call it. The gold backs never lie." },
  { title: "The whirlpool", line: "Once a game, every player gets to cause a little chaos. Use it well." },
];

export const deal: [players: number, cards: number][] = [[2, 9], [3, 8], [4, 6], [5, 5]];

export const steps: { title: string; lines: string[] }[] = [
  {
    title: "Set up",
    lines: [
      "Shuffle and deal (see the table).",
      "Spread the rest face up in the middle. That’s the pool. Don’t stack them.",
      "Pick up your hand and keep it close. Whoever goes first, play passes round the circle.",
    ],
  },
  {
    title: "Your turn",
    lines: [
      "Get one card: pick one up from the pool, or steal one from a player.",
      "Lay down every pair in your hand, face up. No saving them for later.",
    ],
  },
  {
    title: "Steal",
    lines: [
      "Pick a player. They flash their hand for one second, then hide it. No rearranging.",
      "Call a card by position (“third from the left”) and take it. Then give them back any card of yours.",
    ],
  },
  {
    title: "Challenge",
    lines: [
      "Think a laid-down pair isn’t the same shade? Challenge it, any time. Flip both cards and compare the code names.",
      "Match: the pair stays. No match: it goes back to its owner’s hand. Whoever was wrong gives one card to whoever was right.",
    ],
  },
  {
    title: "Win",
    lines: [
      "Down to one card? Lay it face up in front of you. It still counts as your hand.",
      "Empty your hand to win: pick up or steal that card’s match, or give your last card away in a challenge.",
    ],
  },
];

export const whirlpool = "Once per player, per game, at any moment (even on someone else’s turn), swirl the pool around with your hands. Anyone eyeing a card just lost track of it.";

export const spirit = {
  do: ["Look before you touch. Touched it? It’s yours.", "Flash for a full second.", "Challenge shady pairs. The code names don’t lie."],
  dont: ["Move pool cards, unless it’s your whirlpool.", "Dip your cards in the pool to compare.", "Rearrange your hand mid-steal."],
};

export const faq = [
  ["Is it OK for colour-blind players?", "It’s tough. Play in teams and let them be the judge of every challenge."],
  ["How do I know who’s right?", "Every card has a code name on the back. Flip both. The names settle it."],
] as const;
