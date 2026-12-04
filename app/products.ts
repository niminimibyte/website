export type GameId = "blurt" | "blue";

export const gameNames: Record<GameId, string> = { blurt: "BLURT!", blue: "Fifty Shades of Blue" };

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
      { src: "/products/blurt-studio-box.jpg", alt: "The yellow BLURT! launch-edition box on a soft coral backdrop" },
      { src: "/products/blurt-studio-cards.jpg", alt: "The BLURT! box beside a deck and a fan of BLURT! cards, backs up" },
      { src: "/products/blurt-studio-fronts.jpg", alt: "The BLURT! box among a spread of face-up cards: First Letter, Last Letter, Shrtr and ACHOO!" },
    ],
    facts: [
      ["Players", "2 to 8"],
      ["Ages", "14+"],
      ["Time", "About 10 minutes"],
      ["In the box", "70 cards and the rule cards, in a numbered launch-edition box"],
    ],
    howItPlays: [
      "One word goes round the table, and every card changes the rule for the next one. Rhyme it, connect it, stretch it out.",
      "SMART becomes FART, FART becomes GAS. It goes downhill quickly. And when ACHOO! lands, don't be the last one to say “Bless you.”",
    ],
  },
  {
    slug: "fifty-shades-of-blue",
    name: "Fifty Shades of Blue",
    tagline: "A matching game with 25 blues that are very nearly the same.",
    price: 999,
    boxes: ["blue"],
    theme: "blue",
    no: "02",
    kind: "Blue game",
    meta: "2 to 5 players · 14+ · 15 to 20 minutes",
    images: [
      { src: "/products/fsb-studio-box.jpg", alt: "The navy and gold Fifty Shades of Blue launch-edition box on a warm sand backdrop" },
      { src: "/products/fsb-studio-cards.jpg", alt: "The Fifty Shades of Blue box beside a deck and a fan of cards, gold-foiled backs up" },
      { src: "/products/fsb-studio-fronts.jpg", alt: "The Fifty Shades of Blue box among a spread of face-up cards in many shades of blue" },
    ],
    facts: [
      ["Players", "2 to 5"],
      ["Ages", "14+"],
      ["Time", "15 to 20 minutes"],
      ["In the box", "50 cards (25 shades, two of each) and the rule cards, in a numbered launch-edition box"],
    ],
    howItPlays: [
      "Twenty-five shades of blue, two of each. Some pairs are easy. Some are cruel.",
      "Find your pairs before anyone else does, and keep a close eye on your hand. When eyes disagree, the gold back settles it.",
    ],
  },
  {
    slug: "both-games",
    name: "Both games",
    tagline: "BLURT! and Fifty Shades of Blue together, for a little less. You pick a box number for each.",
    price: 1499,
    boxes: ["blurt", "blue"],
    theme: "bundle",
    no: "01 + 02",
    kind: "Both games",
    meta: "One numbered box of each",
    images: [
      { src: "/products/bundle-studio-boxes.jpg", alt: "The BLURT! and Fifty Shades of Blue launch-edition boxes side by side" },
      { src: "/products/blurt-studio-box.jpg", alt: "The yellow BLURT! launch-edition box on a soft coral backdrop" },
      { src: "/products/blurt-studio-cards.jpg", alt: "The BLURT! box beside a deck and a fan of BLURT! cards, backs up" },
      { src: "/products/blurt-studio-fronts.jpg", alt: "The BLURT! box among a spread of face-up cards: First Letter, Last Letter, Shrtr and ACHOO!" },
      { src: "/products/fsb-studio-box.jpg", alt: "The navy and gold Fifty Shades of Blue launch-edition box on a warm sand backdrop" },
      { src: "/products/fsb-studio-cards.jpg", alt: "The Fifty Shades of Blue box beside a deck and a fan of cards, gold-foiled backs up" },
      { src: "/products/fsb-studio-fronts.jpg", alt: "The Fifty Shades of Blue box among a spread of face-up cards in many shades of blue" },
    ],
    facts: [
      ["Players", "2 to 8 (BLURT!), 2 to 5 (Fifty Shades)"],
      ["Ages", "14+"],
      ["In the box", "One numbered BLURT! box and one numbered Fifty Shades of Blue box"],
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
