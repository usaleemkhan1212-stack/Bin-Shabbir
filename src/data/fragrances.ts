/**
 * The nine approved Bin Shabbir fragrances.
 *
 * Names, meanings, taglines and note pyramids are taken from the Master Brand
 * Document (sections 04–06). Stories, composition text and collection ledes
 * were rewritten for the site in November 2026 at the owner's request, from
 * the document's originals; they add no new claims.
 *
 * `handle` must match the Shopify product handle. That is the only join between
 * this editorial record and live commerce data — see `app/lib/catalog.ts`.
 */

import type { Collection, Fragrance } from "./types";

export const COLLECTIONS: Collection[] = [
  {
    id: "female",
    handle: "for-her",
    navLabel: "For Her",
    label: "Female Collection",
    headline: "She Who Leaves a Mark",
    lede: "Three fragrances for women who stopped asking for permission a long time ago. Pick the one that sounds like you. Everyone will know which one you chose.",
    palette: { tint: "#FBF1F0", wash: "#F6E8E6", accent: "#C98F93", ink: "#6B3F42" },
  },
  {
    id: "male",
    handle: "for-him",
    navLabel: "For Him",
    label: "Male Collection",
    headline: "Built to Be Remembered",
    lede: "Three fragrances for men who would rather be recognised than introduced. Nothing loud. Nothing borrowed. Nothing you'll smell on the next man.",
    palette: { tint: "#EEF4F2", wash: "#E4EDE8", accent: "#5F8C7E", ink: "#2A4C43" },
  },
  {
    id: "unisex",
    handle: "unisex",
    navLabel: "Unisex",
    label: "Unisex Collection",
    headline: "Beyond Definition",
    lede: "Three fragrances that don't care who wears them, only that it's someone with nerve. Black rose with oud. Saffron with iris. Passion fruit with oud.",
    palette: { tint: "#FBF3E6", wash: "#F4E6CE", accent: "#BF9450", ink: "#64491F" },
  },
];

export const FRAGRANCES: Fragrance[] = [
  {
    number: 1,
    handle: "almas",
    name: "Almas",
    meaning: "Light of Diamond",
    collection: "female",
    tagline: "She doesn't shine. She blinds.",
    impressionOf: "Bright Crystal Absolu",
    story:
      "She walks in and the light in the room seems to change. Nobody can say why. She doesn't perform, doesn't compete, doesn't try. She is simply the clearest thing in the room, and everyone else quietly adjusts.",
    composition:
      "Crisp citrus and white florals first, clean and sharp as light through cut glass. Then soft peony and jasmine, unhurried. It ends on a warm, luminous musk that sits close to the skin.",
    notes: [
      { id: "citrus", stage: "top", phrasing: "Crisp citrus" },
      { id: "white-floral", stage: "top", phrasing: "White florals" },
      { id: "peony", stage: "heart", phrasing: "Soft peony" },
      { id: "jasmine", stage: "heart", phrasing: "Jasmine" },
      { id: "musk", stage: "base", phrasing: "Warm, luminous musk" },
    ],
    families: ["floral", "fresh"],
    moods: ["radiant", "fresh"],
    palette: { tint: "#FBF1F0", wash: "#F6E8E6", accent: "#C98F93", ink: "#6B3F42" },
  },
  {
    number: 2,
    handle: "zulaikha",
    name: "Zulaikha",
    meaning: "Queen",
    collection: "female",
    tagline: "Royalty is not worn. It is felt.",
    impressionOf: "Lady Million Royal",
    story:
      "She has never asked for a seat at the table. The table rearranges itself. She isn't loud and she isn't cold. She knows exactly what she's worth, and very quickly, so does everyone else.",
    composition:
      "Gold-dusted neroli and bergamot open it, warm from the first breath. Then lush rose and patchouli, deepened with honey and amber. It settles into sandalwood and velvet musk. Rich, bold, and completely unapologetic about it.",
    notes: [
      { id: "neroli", stage: "top", phrasing: "Gold-dusted neroli" },
      { id: "bergamot", stage: "top", phrasing: "Bergamot" },
      { id: "rose", stage: "heart", phrasing: "Lush rose" },
      { id: "patchouli", stage: "heart", phrasing: "Patchouli" },
      { id: "honey", stage: "heart", phrasing: "Honey" },
      { id: "amber", stage: "heart", phrasing: "Amber" },
      { id: "sandalwood", stage: "base", phrasing: "Sandalwood" },
      { id: "musk", stage: "base", phrasing: "Velvet musk" },
    ],
    families: ["floral", "spicy"],
    moods: ["bold", "radiant"],
    palette: { tint: "#FAF3E6", wash: "#F2E8D8", accent: "#BE9B57", ink: "#6A5225" },
  },
  {
    number: 3,
    handle: "dilkash",
    name: "Dilkash",
    meaning: "Captivating",
    collection: "female",
    tagline: "Once noticed, never forgotten.",
    impressionOf: "Les Sables Roses",
    story:
      "Picture the desert at dusk, when the sand turns to gold and, impossibly, the air smells of roses. That place shouldn't exist. Dilkash is proof that it does.",
    composition:
      "Powdery rose absolute, full and warm, as if the flower were cupped in your hand. Beneath it, golden oud and cedarwood, dry and ancient. Then vanilla and white musk soften everything into something tender and private.",
    notes: [
      { id: "rose", stage: "top", phrasing: "Powdery rose absolute" },
      { id: "oud", stage: "heart", phrasing: "Golden oud" },
      { id: "cedarwood", stage: "heart", phrasing: "Cedarwood" },
      { id: "vanilla", stage: "base", phrasing: "Vanilla" },
      { id: "white-musk", stage: "base", phrasing: "White musk" },
    ],
    families: ["floral", "woody"],
    moods: ["romantic", "grounded"],
    palette: { tint: "#FAEFEA", wash: "#F3E2D8", accent: "#C58E74", ink: "#6E4330" },
  },
  {
    number: 4,
    handle: "fateh",
    name: "Fateh",
    meaning: "Conqueror",
    collection: "male",
    tagline: "Smells like victory.",
    impressionOf: "Creed Aventus",
    story:
      "He doesn't enter rooms. He arrives in them. He isn't cold, he's certain, and certainty makes people nervous. The outcome was decided before he walked in. History has no time for men who hesitate.",
    composition:
      "Blackcurrant and crisp apple open it, bright and fearless. Smoky birch and jasmine follow: fire and grace in the same breath. Oakmoss, ambergris and musk finish it, and the trail is unmistakably his.",
    notes: [
      { id: "blackcurrant", stage: "top", phrasing: "Blackcurrant" },
      { id: "apple", stage: "top", phrasing: "Crisp apple" },
      { id: "birch", stage: "heart", phrasing: "Smoky birch" },
      { id: "jasmine", stage: "heart", phrasing: "Jasmine" },
      { id: "oakmoss", stage: "base", phrasing: "Oakmoss" },
      { id: "ambergris", stage: "base", phrasing: "Ambergris" },
      { id: "musk", stage: "base", phrasing: "Musk" },
    ],
    families: ["fresh", "woody"],
    moods: ["bold", "fresh"],
    palette: { tint: "#F6F6E9", wash: "#ECEFD8", accent: "#8E9B46", ink: "#4B5423" },
  },
  {
    number: 5,
    handle: "kohsar",
    name: "Kohsar",
    meaning: "Mountain Peak",
    collection: "male",
    tagline: "Still. Certain. Unshakeable.",
    impressionOf: "Silver Mountain Water",
    story:
      "At the top of a mountain there is no noise, no opinion, no pretence. Only cold, honest air. The men who have stood there come back different. Quieter. Harder to impress. Impossible to rattle.",
    composition:
      "Green tea and blackcurrant, sharp and instantly awake. Water lily and white musk at the heart, cool as wind across still water. Sandalwood and soft vetiver underneath, steady and composed.",
    notes: [
      { id: "green-tea", stage: "top", phrasing: "Green tea" },
      { id: "blackcurrant", stage: "top", phrasing: "Blackcurrant" },
      { id: "water-lily", stage: "heart", phrasing: "Water lily" },
      { id: "white-musk", stage: "heart", phrasing: "White musk" },
      { id: "sandalwood", stage: "base", phrasing: "Sandalwood" },
      { id: "vetiver", stage: "base", phrasing: "Soft vetiver" },
    ],
    families: ["fresh", "woody"],
    moods: ["fresh", "grounded"],
    palette: { tint: "#EEF4F2", wash: "#E9F1EC", accent: "#6E9A8E", ink: "#2F4F47" },
  },
  {
    number: 6,
    handle: "karwan",
    name: "Karwan",
    meaning: "Caravan",
    collection: "male",
    tagline: "Every road leaves a scent behind.",
    impressionOf: "Ombre Nomade",
    story:
      "The caravan leaves at dawn, without announcement. He carries the dust of a hundred cities and the smoke of a thousand fires, and he is in no hurry to get anywhere. The road is the point.",
    composition:
      "Smoky incense and spice first, warm and nomadic. Then rose oud and labdanum, rich and unhurried. Amber, benzoin and musk close it, heavy and golden, like the warmth a fire leaves behind.",
    notes: [
      { id: "incense", stage: "top", phrasing: "Smoky incense" },
      { id: "spice", stage: "top", phrasing: "Spice" },
      { id: "rose", stage: "heart", phrasing: "Rose oud" },
      { id: "oud", stage: "heart", phrasing: "Oud" },
      { id: "labdanum", stage: "heart", phrasing: "Labdanum" },
      { id: "amber", stage: "base", phrasing: "Amber" },
      { id: "benzoin", stage: "base", phrasing: "Benzoin" },
      { id: "musk", stage: "base", phrasing: "Musk" },
    ],
    families: ["spicy", "woody"],
    moods: ["mysterious", "grounded"],
    palette: { tint: "#F8F1E6", wash: "#EFE3D0", accent: "#B08A5E", ink: "#5E452A" },
  },
  {
    number: 7,
    handle: "laila-majnu",
    name: "Laila Majnu",
    meaning: "The Greatest Love",
    collection: "unisex",
    tagline: "Not a scent. An obsession.",
    impressionOf: "Penhaligon's Halfeti",
    story:
      "Nobody chooses this kind of love. It arrives uninvited and takes everything. Laila and Majnu didn't fall in love. They were consumed by it, and people have told their story for centuries because nothing else comes close.",
    composition:
      "Velvety black rose and oud from the first second, dark and intimate. Cardamom and saffron run through the heart, smoky and strange. Leather and dark musk at the base. Intense, and impossible to ignore.",
    notes: [
      { id: "black-rose", stage: "top", phrasing: "Velvety black rose" },
      { id: "oud", stage: "top", phrasing: "Oud" },
      { id: "cardamom", stage: "heart", phrasing: "Cardamom" },
      { id: "saffron", stage: "heart", phrasing: "Saffron" },
      { id: "leather", stage: "base", phrasing: "Leather" },
      { id: "musk", stage: "base", phrasing: "Dark musk" },
    ],
    families: ["woody", "floral"],
    moods: ["romantic", "mysterious"],
    palette: { tint: "#F7EDEE", wash: "#EEDFE2", accent: "#A96B74", ink: "#5E3038" },
  },
  {
    number: 8,
    handle: "naqsh",
    name: "Naqsh",
    meaning: "The Imprint",
    collection: "unisex",
    tagline: "Stay, even after you leave.",
    impressionOf: "Crystal Saffron",
    story:
      "Some things leave a mark without asking. A moment you didn't plan to remember. A scent you didn't expect to stay with you. Naqsh is that: something rare, pressed gently into wherever it lands.",
    composition:
      "Honeyed saffron opens it, golden and bright. Iris and soft rose at the heart, refined and deliberate. Warm amber and sandalwood underneath, glowing quietly on the skin.",
    notes: [
      { id: "saffron", stage: "top", phrasing: "Honeyed saffron" },
      { id: "iris", stage: "heart", phrasing: "Iris" },
      { id: "rose", stage: "heart", phrasing: "Soft rose" },
      { id: "amber", stage: "base", phrasing: "Warm amber" },
      { id: "sandalwood", stage: "base", phrasing: "Sandalwood" },
    ],
    families: ["spicy", "floral"],
    moods: ["radiant", "romantic"],
    palette: { tint: "#FCF3E2", wash: "#F7E7C9", accent: "#C79A3E", ink: "#6B501B" },
  },
  {
    number: 9,
    handle: "zarkash",
    name: "Zarkash",
    meaning: "Woven in Gold",
    collection: "unisex",
    tagline: "Not for everyone. Exactly.",
    impressionOf: "Oud Maracuja",
    story:
      "A spice market at the edge of a rainforest. Ancient oud in tropical air. Two things that should clash, and instead make something neither could be alone. Most people won't get it. That's the point.",
    composition:
      "Passion fruit and citrus burst open first, vivid and unexpected. Resinous oud takes over at the heart, ancient and commanding. Warm woods and amber musk finish it, smooth and entirely its own.",
    notes: [
      { id: "passion-fruit", stage: "top", phrasing: "Passion fruit" },
      { id: "citrus", stage: "top", phrasing: "Citrus" },
      { id: "oud", stage: "heart", phrasing: "Resinous oud" },
      { id: "woods", stage: "base", phrasing: "Warm woods" },
      { id: "amber", stage: "base", phrasing: "Amber musk" },
    ],
    families: ["fresh", "spicy"],
    moods: ["mysterious", "bold"],
    palette: { tint: "#FBF0E4", wash: "#F6E3CB", accent: "#C98C45", ink: "#67451F" },
  },
];

const BY_HANDLE = new Map(FRAGRANCES.map((fragrance) => [fragrance.handle, fragrance]));
const COLLECTION_BY_HANDLE = new Map(COLLECTIONS.map((collection) => [collection.handle, collection]));

export function getFragrance(handle: string): Fragrance | undefined {
  return BY_HANDLE.get(handle);
}

export function getCollection(handle: string): Collection | undefined {
  return COLLECTION_BY_HANDLE.get(handle);
}

export function getCollectionById(id: Collection["id"]): Collection {
  const collection = COLLECTIONS.find((candidate) => candidate.id === id);
  if (!collection) throw new Error(`Unknown collection: ${id}`);
  return collection;
}

export function fragrancesInCollection(id: Collection["id"]): Fragrance[] {
  return FRAGRANCES.filter((fragrance) => fragrance.collection === id);
}

/** Fragrances that carry a given note, in catalogue order. */
export function fragrancesWithNote(noteId: string): Fragrance[] {
  return FRAGRANCES.filter((fragrance) =>
    fragrance.notes.some((note) => note.id === noteId),
  );
}

/** Notes a fragrance carries at a given stage, in the order the document lists them. */
export function notesAtStage(fragrance: Fragrance, stage: "top" | "heart" | "base") {
  return fragrance.notes.filter((note) => note.stage === stage);
}

/** Two other fragrances sharing the most notes with this one. */
export function relatedFragrances(fragrance: Fragrance, count = 3): Fragrance[] {
  const own = new Set(fragrance.notes.map((note) => note.id));

  return FRAGRANCES.filter((candidate) => candidate.handle !== fragrance.handle)
    .map((candidate) => ({
      candidate,
      shared: candidate.notes.filter((note) => own.has(note.id)).length,
      sameCollection: candidate.collection === fragrance.collection ? 1 : 0,
    }))
    .sort(
      (a, b) =>
        b.shared - a.shared ||
        b.sameCollection - a.sameCollection ||
        a.candidate.number - b.candidate.number,
    )
    .slice(0, count)
    .map((entry) => entry.candidate);
}
