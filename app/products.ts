export type GameId = "blurt" | "blue";

export const gameNames: Record<GameId, string> = { blurt: "BLURT!", blue: "50 Shades of Blue" };

export type Product = {
  slug: string;
  name: string;
  tagline: string;
  /** Price in rupees. */
  price: number;
  /** Which numbered launch-edition boxes the buyer picks for this product. */
  boxes: GameId[];
  images: { src: string; alt: string }[];
  facts: [label: string, value: string][];
  howItPlays: string[];
  theme: "blurt" | "blue" | "bundle";
  /** Catalogue number in the Noisy Moves collection, and the kind of game. */
  no: string;
  kind: string;
  /** Players, age, time in one short line. */
  meta: string;
};

export const products: Product[] = [
  {
    slug: "blurt",
    name: "BLURT!",
    tagline: "A fast word game where the next word has to fit the card in play.",
    price: 799,
    boxes: ["blurt"],
    theme: "blurt",
    no: "01",
    kind: "Word game",
    meta: "2 to 8 players · 14+ · 10 minutes",
    images: [
      { src: "/products/blurt-box.jpg", alt: "The yellow BLURT! launch-edition box with five of its cards fanned out beside it" },
      { src: "/products/blurt-fan.jpg", alt: "Six BLURT! cards fanned out on the table: First Letter, Shorter, ACHOO!, Last Letter and the card back" },
      { src: "/products/blurt-row.jpg", alt: "Five BLURT! cards laid out in a neat row, seen from above" },
      { src: "/products/blurt-scatter.jpg", alt: "BLURT! cards scattered across the table in messy piles" },
    ],
    facts: [
      ["Players", "2 to 8"],
      ["Ages", "14+"],
      ["Time", "About 10 minutes"],
      ["In the box", "70 cards and the rule cards, in a numbered launch-edition box"],
    ],
    howItPlays: [
      "Someone starts with a word. The next player blurts a word that fits the card in play: one that rhymes, one that starts with the last letter, one that's longer, one that has nothing to do with it.",
      "SMART becomes FART (rhyme), FART becomes GAS (connect), GAS becomes UNICORN (longer). It goes downhill quickly.",
      "Black cards hit the whole table at once. When ACHOO! lands, don't be the last one to say “Bless you.”",
    ],
  },
  {
    slug: "fifty-shades-of-blue",
    name: "50 Shades of Blue",
    tagline: "A matching game with 25 blues that are very nearly the same.",
    price: 899,
    boxes: ["blue"],
    theme: "blue",
    no: "02",
    kind: "Colour game",
    meta: "2 to 5 players · 14+ · 15 to 20 minutes",
    images: [
      { src: "/products/fsb-box.jpg", alt: "The navy and gold 50 Shades of Blue launch-edition box with five cards fanned out beside it" },
      { src: "/products/fsb-fan.jpg", alt: "Six 50 Shades of Blue cards fanned out, from pale blue to the gold-foiled navy back" },
      { src: "/products/fsb-row.jpg", alt: "Four shades of blue and a gold-foiled card back laid out in a row, seen from above" },
      { src: "/products/fsb-scatter.jpg", alt: "50 Shades of Blue cards scattered across the table in messy piles" },
    ],
    facts: [
      ["Players", "2 to 5"],
      ["Ages", "14+"],
      ["Time", "15 to 20 minutes"],
      ["In the box", "50 cards (25 shades, two of each) and the rule cards, in a numbered launch-edition box"],
    ],
    howItPlays: [
      "Every card is a single shade of blue, and there are two of each. Some pairs are easy. Some are cruel.",
      "On your turn, swap a card from your hand with one on the table. When you think you're holding a pair, turn them over: the code name on the back tells you if you were right.",
      "Right, and the pair is out of your hand. Wrong, and you pick up more. First to an empty hand wins.",
    ],
  },
  {
    slug: "both-games",
    name: "Both games",
    tagline: "BLURT! and 50 Shades of Blue together, for a little less. You pick a box number for each.",
    price: 1299,
    boxes: ["blurt", "blue"],
    theme: "bundle",
    no: "01 + 02",
    kind: "Both games",
    meta: "One numbered box of each",
    images: [
      { src: "/products/bundle-box.jpg", alt: "The BLURT! and 50 Shades of Blue boxes side by side, with cards from both games fanned in front" },
      { src: "/products/bundle-row.jpg", alt: "A row of BLURT! cards above a row of 50 Shades of Blue cards, seen from above" },
      { src: "/products/bundle-scatter.jpg", alt: "BLURT! cards on one side and 50 Shades of Blue cards on the other, split by a clean line" },
    ],
    facts: [
      ["Players", "2 to 8 (BLURT!), 2 to 5 (50 Shades)"],
      ["Ages", "14+"],
      ["In the box", "One numbered BLURT! box and one numbered 50 Shades of Blue box"],
    ],
    howItPlays: [
      "One loud game and one quiet, squinting one. Good for a games night that needs both.",
    ],
  },
];

export const getProduct = (slug: string) => products.find((p) => p.slug === slug);

export const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;

export const bundleSaving = () => {
  const [a, b, c] = ["blurt", "fifty-shades-of-blue", "both-games"].map((s) => getProduct(s)!.price);
  return a + b - c;
};
