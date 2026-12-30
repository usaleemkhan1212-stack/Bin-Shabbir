/**
 * Brand identity and editorial copy.
 *
 * Drawn from the Master Brand Document. The story chapters were rewritten for
 * the site in November 2026 at the owner's request; they add no new facts.
 * Nothing about the family, the company's history, its certifications or its
 * policies is invented — where the document is silent, this file is silent too.
 */

import { COLLECTIONS } from "./fragrances";

export const BRAND = {
  name: "Bin Shabbir",
  tagline: "Simply. Exceptional.",
  /** The line the master document closes on. */
  signature: "Nine fragrances. One promise. A family name behind all of it.",
  origin: "Pakistan",
  instagram: "https://www.instagram.com/binshabbirofficial/",
  instagramHandle: "@binshabbirofficial",
  /** The official WhatsApp, where every order arrives. Digits only, for wa.me links. */
  whatsapp: "923077744468",
  whatsappDisplay: "+92 307 7744468",
  preparedBy: "The Digital Marketing Services",
} as const;

/**
 * Primary navigation, split either side of the centred logo: shopping on the
 * left, the house on the right. Collection links come from the catalogue.
 */
export const NAV_LEFT = [
  { label: "Shop All", to: "/collections/all" },
  ...COLLECTIONS.map((collection) => ({
    label: collection.navLabel,
    to: `/collections/${collection.handle}`,
  })),
];

export const NAV_RIGHT = [
  { label: "Scent Studio", to: "/scent-studio" },
  { label: "Our Story", to: "/pages/our-story" },
];

/** Both halves in order, for the mobile menu. */
export const NAV_LINKS = [...NAV_LEFT, ...NAV_RIGHT];

export const HERO = {
  headline: "Smell like you meant it.",
  subheadline: "Nine fragrances with names worth saying out loud. Everyone else is wearing the same five bestsellers.",
  primaryCta: { label: "Shop the Nine", to: "/collections/all" },
  secondaryCta: { label: "Find Your Scent", to: "/scent-studio" },
} as const;

/**
 * The father-and-son story, section 03 of the master document, broken into
 * reading sections for `/pages/our-story`.
 */
export const STORY = {
  headline: "A Name Built on Love.",
  subhead: "A Legacy Built on Trust.",
  standfirst: "A father, a son, and a name worth living up to.",
  quote: {
    text: "We don't just sell fragrance. We offer you something a father would choose for his own.",
    attribution: "Bin Shabbir",
  },
  chapters: [
    {
      id: "conversation",
      eyebrow: "The beginning",
      heading: "It started with a father and a son",
      body: [
        "Bin Shabbir didn't start in a boardroom. It started in a conversation between a father and his son, about what a family name is worth when you carry it properly. Their answer: more than a label. A standard.",
        "Shabbir is the father. His values, his taste and the way he saw the world are the foundation of this house. Carrying his name isn't something we take lightly. It is the reason we exist.",
      ],
    },
    {
      id: "belief",
      eyebrow: "The belief",
      heading: "The finest, now. Not someday.",
      body: [
        "A father wants the best for his child. Not someday, not when it becomes affordable. Now. Every decision in this house starts there.",
        "Every fragrance, every bottle and every note is held to one question: would a father be proud to give this to his son?",
      ],
    },
    {
      id: "scent",
      eyebrow: "Why fragrance",
      heading: "Scent is memory",
      body: [
        "We started with fragrance because scent is the first thing people notice about you and the last thing they forget.",
        "Every name in the house comes from our language, our land and our people. The conquering spirit of Fateh. The quiet depth of Laila Majnu. The diamond light of Almas. The golden imprint of Naqsh. Each one is a story worth wearing.",
      ],
    },
    {
      id: "pride",
      eyebrow: "Where we stand",
      heading: "Pakistani, and proud of it",
      body: [
        "We are a Pakistani house and we say so openly. We aren't chasing the world. We're showing it what we're made of.",
        "Quality you notice before you see the price. Elegance that doesn't need a foreign name to be believed. And a promise that nothing leaves our hands unless it is worthy of the name it carries.",
        "This is only the beginning. The house is being built carefully, one fragrance at a time, and like anything a father hands to his son, it is meant to last.",
      ],
    },
  ],
} as const;

/** Identity notes from section 01, shown on the story page. */
export const IDENTITY = {
  logo: "The Bin Shabbir logo combines Arabic calligraphy with a clean English wordmark. The calligraphy mark carries cultural depth and authenticity while the English type brings modern legibility. Together they represent the brand's core identity — rooted in heritage, built for today.",
  colour:
    "The palette draws from the richness of nature and luxury — deep emerald greens grounded in heritage and champagne gold that speaks to premium quality.",
  tagline:
    "Two words. A deliberate full stop between them. The period is not a mistake — it is confidence. Simply. Exceptional. works on a logo, a bottle, a billboard, and packaging. It says quality without describing it.",
} as const;

export const FOOTER_GROUPS = [
  {
    title: "Shop",
    links: [
      { label: "All Fragrances", to: "/collections/all" },
      ...COLLECTIONS.map((collection) => ({
        label: collection.navLabel,
        to: `/collections/${collection.handle}`,
      })),
      { label: "Fragrance Library", to: "/fragrance-library" },
    ],
  },
  {
    title: "Discover",
    links: [
      { label: "Scent Studio", to: "/scent-studio" },
      { label: "Our Story", to: "/pages/our-story" },
      { label: "Search", to: "/search" },
    ],
  },
];

export const NEWSLETTER = {
  heading: "Hear it first.",
  body: "New launches and the stories behind them, straight from the house. Rarely. Never filler.",
  cta: "Get on the list",
} as const;
