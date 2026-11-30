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
};

export const products: Product[] = [
  {
    slug: "blurt",
    name: "BLURT!",
    tagline: "A fast word game where the next word has to fit the card in play.",
    price: 799,
    boxes: ["blurt"],
    theme: "blurt",
    images: [
      { src: "/products/blurt-1.jpg", alt: "BLURT! box lid with a deck and four cards fanned out" },
      { src: "/products/blurt-2.jpg", alt: "Eight BLURT! cards laid out: Rhyme, First Letter, Last Letter, Connect, Disconnect, Longer, Shorter and Achoo" },
      { src: "/products/blurt-3.jpg", alt: "The orange BLURT! card back next to the black ACHOO! card" },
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
    images: [
      { src: "/products/fsb-1.jpg", alt: "A 50 Shades of Blue deck with eight shade cards fanned from light to dark" },
      { src: "/products/fsb-2.jpg", alt: "All 25 shades of blue laid out in a grid" },
      { src: "/products/fsb-3.jpg", alt: "The navy and gold card back next to a bright blue card front" },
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
    images: [
      { src: "/products/bundle-1.jpg", alt: "BLURT! and 50 Shades of Blue decks together with a few cards from each" },
      { src: "/products/blurt-1.jpg", alt: "BLURT! box lid with a deck and four cards fanned out" },
      { src: "/products/fsb-1.jpg", alt: "A 50 Shades of Blue deck with eight shade cards fanned from light to dark" },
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
