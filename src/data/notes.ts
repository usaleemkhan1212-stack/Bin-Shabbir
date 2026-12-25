/**
 * The shared ingredient vocabulary.
 *
 * Every entry here appears in at least one fragrance's note pyramid in the
 * Master Brand Document — nothing is invented to pad the list. The Scent
 * Constellation draws from this: selecting a note highlights the fragrances
 * that carry it, so the links are only as honest as this table.
 */

import type { Note } from "./types";

export const NOTES = {
  citrus: {
    id: "citrus",
    name: "Citrus",
    description: "The first clean breath of a fragrance, bright and immediately awake.",
    family: "fresh",
  },
  bergamot: {
    id: "bergamot",
    name: "Bergamot",
    description: "Citrus with the bitterness left in — sharper and more composed than lemon.",
    family: "fresh",
  },
  neroli: {
    id: "neroli",
    name: "Neroli",
    description: "Orange blossom distilled to its gold: floral, honeyed, faintly green.",
    family: "floral",
  },
  blackcurrant: {
    id: "blackcurrant",
    name: "Blackcurrant",
    description: "Dark fruit with a green edge. It reads as confidence rather than sweetness.",
    family: "fresh",
  },
  apple: {
    id: "apple",
    name: "Apple",
    description: "Crisp and bright at the opening, gone before you can name it.",
    family: "fresh",
  },
  "passion-fruit": {
    id: "passion-fruit",
    name: "Passion Fruit",
    description: "Tropical and unexpected — the note that makes you look twice.",
    family: "fresh",
  },
  "green-tea": {
    id: "green-tea",
    name: "Green Tea",
    description: "Cool, dry and clarifying, like air at altitude.",
    family: "fresh",
  },
  "white-floral": {
    id: "white-floral",
    name: "White Florals",
    description: "Petals read as light rather than scent: clean, luminous, weightless.",
    family: "floral",
  },
  peony: {
    id: "peony",
    name: "Peony",
    description: "Soft and full-handed, a flower that opens slowly.",
    family: "floral",
  },
  jasmine: {
    id: "jasmine",
    name: "Jasmine",
    description: "Night-blooming and faintly narcotic — the most persuasive of the florals.",
    family: "floral",
  },
  rose: {
    id: "rose",
    name: "Rose",
    description: "The oldest note in perfumery, and still the one that carries the most feeling.",
    family: "floral",
  },
  "black-rose": {
    id: "black-rose",
    name: "Black Rose",
    description: "Rose with the light turned down: velvety, consuming, a little dangerous.",
    family: "floral",
  },
  iris: {
    id: "iris",
    name: "Iris",
    description: "Powdery and aloof. It gives a fragrance its posture.",
    family: "floral",
  },
  "water-lily": {
    id: "water-lily",
    name: "Water Lily",
    description: "Floral coolness, like wind moving across still water.",
    family: "fresh",
  },
  oud: {
    id: "oud",
    name: "Oud",
    description: "Resinous, ancient, commanding. The note our part of the world gave perfumery.",
    family: "woody",
  },
  sandalwood: {
    id: "sandalwood",
    name: "Sandalwood",
    description: "Creamy wood that stays close to the skin and warms with it.",
    family: "woody",
  },
  cedarwood: {
    id: "cedarwood",
    name: "Cedarwood",
    description: "Dry, golden and grounding, the smell of a pencil sharpened in sunlight.",
    family: "woody",
  },
  birch: {
    id: "birch",
    name: "Birch",
    description: "Smoke and tar held in check — the structural backbone of a bold composition.",
    family: "woody",
  },
  oakmoss: {
    id: "oakmoss",
    name: "Oakmoss",
    description: "Forest floor after rain: earthy, green-black, impossible to fake.",
    family: "woody",
  },
  vetiver: {
    id: "vetiver",
    name: "Vetiver",
    description: "Dry roots and cool earth. It keeps a fresh fragrance from floating away.",
    family: "woody",
  },
  woods: {
    id: "woods",
    name: "Warm Woods",
    description: "The settled, enduring part of a fragrance, where it decides to stay.",
    family: "woody",
  },
  amber: {
    id: "amber",
    name: "Amber",
    description: "Golden, resinous warmth. It makes a fragrance feel lit from inside.",
    family: "spicy",
  },
  saffron: {
    id: "saffron",
    name: "Saffron",
    description: "The most precious spice there is — honeyed, leathery, unmistakably gold.",
    family: "spicy",
  },
  cardamom: {
    id: "cardamom",
    name: "Cardamom",
    description: "Green spice with a cool edge, familiar to anyone raised on good chai.",
    family: "spicy",
  },
  spice: {
    id: "spice",
    name: "Spice",
    description: "The market at the edge of the road: warm, layered, well travelled.",
    family: "spicy",
  },
  incense: {
    id: "incense",
    name: "Incense",
    description: "Smoke with intention. It turns a fragrance into an occasion.",
    family: "spicy",
  },
  labdanum: {
    id: "labdanum",
    name: "Labdanum",
    description: "Dark resin, sweet and leathery, the amber note's older sibling.",
    family: "spicy",
  },
  benzoin: {
    id: "benzoin",
    name: "Benzoin",
    description: "Balsamic sweetness that settles like the warmth left by a fire.",
    family: "spicy",
  },
  honey: {
    id: "honey",
    name: "Honey",
    description: "Thick, golden and faintly animalic — sweetness with a pulse.",
    family: "spicy",
  },
  vanilla: {
    id: "vanilla",
    name: "Vanilla",
    description: "Soft, tender and personal. The note that makes a fragrance feel like comfort.",
    family: "spicy",
  },
  patchouli: {
    id: "patchouli",
    name: "Patchouli",
    description: "Dark, damp earth. In small measure it gives a floral its shadow.",
    family: "woody",
  },
  leather: {
    id: "leather",
    name: "Leather",
    description: "Smooth, smoky and worn-in, carrying the memory of everywhere it has been.",
    family: "woody",
  },
  musk: {
    id: "musk",
    name: "Musk",
    description: "What is left when everything else has gone. The part people remember as you.",
    family: "woody",
  },
  "white-musk": {
    id: "white-musk",
    name: "White Musk",
    description: "Clean skin, warmed. Quiet enough to be mistaken for your own scent.",
    family: "fresh",
  },
  ambergris: {
    id: "ambergris",
    name: "Ambergris",
    description: "Salt, warmth and depth — the note that makes a trail refuse to fade.",
    family: "woody",
  },
} as const satisfies Record<string, Note>;

export type NoteId = keyof typeof NOTES;

export const ALL_NOTES: Note[] = Object.values(NOTES);

export function getNote(id: NoteId): Note {
  return NOTES[id];
}
