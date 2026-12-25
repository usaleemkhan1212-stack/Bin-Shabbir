/**
 * Scent Studio: a four-stage guided recommendation.
 *
 * The matching is deterministic and inspectable. Each answer carries explicit
 * weights over moods, scent families and individual notes; fragrances are
 * scored against the answers given, and the reasons shown to the visitor are
 * generated from the attributes that actually scored — never from a template
 * sentence, and never as a percentage. The same answers always give the same
 * result.
 */

import { FRAGRANCES } from "./fragrances";
import { NOTES, type NoteId } from "./notes";
import type { Fragrance, Mood, ScentFamily } from "./types";

type Weights = {
  moods?: Partial<Record<Mood, number>>;
  families?: Partial<Record<ScentFamily, number>>;
  notes?: Partial<Record<NoteId, number>>;
};

export type StudioOption = {
  id: string;
  label: string;
  /** Shown under the label — concrete, not decorative. */
  hint: string;
  /** Pale card field, and the accent its drawn mark is made from. */
  tint: string;
  accent: string;
  ink: string;
  weights: Weights;
};

export type StudioStage = {
  id: string;
  /** Short label for the progress indicator. */
  step: string;
  question: string;
  lede: string;
  options: StudioOption[];
};

export const STAGES: StudioStage[] = [
  {
    id: "feeling",
    step: "Feeling",
    question: "How do you want to feel?",
    lede: "Start with the version of yourself you are dressing for.",
    options: [
      {
        id: "powerful",
        label: "Powerful",
        hint: "Certain before you speak",
        tint: "#EBEED3",
        accent: "#8E9B46",
        ink: "#4B5423",
        weights: { moods: { bold: 3, grounded: 1 } },
      },
      {
        id: "effortless",
        label: "Effortless",
        hint: "Clear, easy, unforced",
        tint: "#E1EDE8",
        accent: "#6E9A8E",
        ink: "#2F4F47",
        weights: { moods: { fresh: 3, grounded: 1 } },
      },
      {
        id: "romantic",
        label: "Romantic",
        hint: "Close, warm, meant for someone",
        tint: "#F5E2E5",
        accent: "#A96B74",
        ink: "#5E3038",
        weights: { moods: { romantic: 3, radiant: 1 } },
      },
      {
        id: "mysterious",
        label: "Mysterious",
        hint: "Read slowly, never fully",
        tint: "#ECE4D7",
        accent: "#8E7350",
        ink: "#4E3D24",
        weights: { moods: { mysterious: 3 } },
      },
    ],
  },
  {
    id: "world",
    step: "World",
    question: "Which world draws you in?",
    lede: "Every fragrance in the house belongs to one of these four.",
    options: [
      {
        id: "citrus",
        label: "Citrus & Fresh Air",
        hint: "Green tea, blackcurrant, cool water",
        tint: "#E7EFDD",
        accent: "#7E9A58",
        ink: "#43542C",
        weights: { families: { fresh: 3 }, notes: { citrus: 1, "green-tea": 1, bergamot: 1 } },
      },
      {
        id: "florals",
        label: "Blooming Florals",
        hint: "Rose, jasmine, peony, iris",
        tint: "#F4E3E5",
        accent: "#C08A92",
        ink: "#6B3F42",
        weights: { families: { floral: 3 }, notes: { rose: 1, jasmine: 1, peony: 1, iris: 1 } },
      },
      {
        id: "woods",
        label: "Warm Woods",
        hint: "Oud, sandalwood, cedar, vetiver",
        tint: "#E1EAE4",
        accent: "#4F7A68",
        ink: "#24453A",
        weights: { families: { woody: 3 }, notes: { oud: 1, sandalwood: 1, cedarwood: 1 } },
      },
      {
        id: "spices",
        label: "Spices & Amber",
        hint: "Saffron, cardamom, incense, amber",
        tint: "#F7E8CC",
        accent: "#BE9450",
        ink: "#6B501B",
        weights: {
          families: { spicy: 3 },
          notes: { saffron: 1, cardamom: 1, incense: 1, amber: 1 },
        },
      },
    ],
  },
  {
    id: "occasion",
    step: "Occasion",
    question: "Where will you wear it?",
    lede: "A fragrance behaves differently at noon than it does at midnight.",
    options: [
      {
        id: "everyday",
        label: "Everyday",
        hint: "Work, errands, ordinary hours",
        tint: "#E7EBE4",
        accent: "#7C8169",
        ink: "#414634",
        weights: {
          families: { fresh: 2 },
          notes: { "white-musk": 2, "green-tea": 1, "water-lily": 1, citrus: 1 },
        },
      },
      {
        id: "special",
        label: "Special Event",
        hint: "Weddings, celebrations, being seen",
        tint: "#F9EBCE",
        accent: "#C79A3E",
        ink: "#6B501B",
        weights: { moods: { radiant: 2 }, notes: { amber: 1, honey: 1, saffron: 1, neroli: 1 } },
      },
      {
        id: "evening",
        label: "Evening",
        hint: "After dark, closer quarters",
        tint: "#E6E2D5",
        accent: "#7A6E55",
        ink: "#423A28",
        weights: {
          moods: { mysterious: 2 },
          notes: { oud: 2, leather: 1, incense: 1, labdanum: 1 },
        },
      },
      {
        id: "gifting",
        label: "Gifting",
        hint: "Chosen for someone else",
        tint: "#F3E2DA",
        accent: "#C58E74",
        ink: "#6E4330",
        weights: {
          moods: { romantic: 2, radiant: 1 },
          notes: { rose: 1, vanilla: 1, saffron: 1 },
        },
      },
    ],
  },
  {
    id: "trail",
    step: "Trail",
    question: "How would you like to leave your mark?",
    lede: "This decides the base — the part people remember after you have gone.",
    options: [
      {
        id: "softly",
        label: "Softly",
        hint: "Close to the skin, for those near you",
        tint: "#EAE7DA",
        accent: "#9A9480",
        ink: "#4C4836",
        weights: {
          notes: { "white-musk": 3, vanilla: 2, iris: 2, "water-lily": 1 },
          moods: { grounded: 1 },
        },
      },
      {
        id: "confidently",
        label: "Confidently",
        hint: "Present in the room, never loud",
        tint: "#E3EAE5",
        accent: "#5F8C7E",
        ink: "#2A4C43",
        weights: { notes: { sandalwood: 2, amber: 2, musk: 2 }, moods: { bold: 1 } },
      },
      {
        id: "unforgettably",
        label: "Unforgettably",
        hint: "A trail that outlasts the evening",
        tint: "#F0E0D0",
        accent: "#A9743F",
        ink: "#573620",
        weights: {
          notes: { oud: 3, leather: 2, ambergris: 2, musk: 1, benzoin: 1 },
          moods: { mysterious: 1, bold: 1 },
        },
      },
    ],
  },
];

export type Answers = Record<string, string>;

export type MatchReason = {
  kind: "mood" | "family" | "note";
  text: string;
};

export type Match = {
  fragrance: Fragrance;
  score: number;
  reasons: MatchReason[];
};

const FAMILY_LABEL: Record<ScentFamily, string> = {
  fresh: "fresh and bright",
  floral: "floral",
  woody: "woody",
  spicy: "warm and spicy",
};

const STAGE_ORDER = ["top", "heart", "base"] as const;

const STAGE_PHRASE = {
  top: "in the opening",
  heart: "at the heart",
  base: "in the base",
} as const;

const MOOD_LABEL: Record<Mood, string> = {
  fresh: "effortless",
  bold: "powerful",
  romantic: "romantic",
  mysterious: "mysterious",
  grounded: "grounded",
  radiant: "radiant",
};

function selectedOptions(answers: Answers): StudioOption[] {
  return STAGES.flatMap((stage) => {
    const chosen = answers[stage.id];
    const option = stage.options.find((candidate) => candidate.id === chosen);
    return option ? [option] : [];
  });
}

/** Sums the weights of every answer given so far into one profile. */
function buildProfile(options: StudioOption[]) {
  const moods = new Map<Mood, number>();
  const families = new Map<ScentFamily, number>();
  const notes = new Map<string, number>();

  for (const option of options) {
    for (const [mood, weight] of Object.entries(option.weights.moods ?? {})) {
      moods.set(mood as Mood, (moods.get(mood as Mood) ?? 0) + weight);
    }
    for (const [family, weight] of Object.entries(option.weights.families ?? {})) {
      families.set(family as ScentFamily, (families.get(family as ScentFamily) ?? 0) + weight);
    }
    for (const [note, weight] of Object.entries(option.weights.notes ?? {})) {
      notes.set(note, (notes.get(note) ?? 0) + weight);
    }
  }

  return { moods, families, notes };
}

function listPhrase(items: string[]): string {
  if (items.length <= 1) return items[0] ?? "";
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

/**
 * Scores every fragrance against the answers and returns the strongest matches,
 * each with the reasons that earned it. Returns at most `limit`, and never
 * returns a fragrance that matched nothing.
 */
export function recommend(answers: Answers, limit = 3): Match[] {
  const options = selectedOptions(answers);
  if (options.length === 0) return [];

  const profile = buildProfile(options);

  const scored = FRAGRANCES.map((fragrance) => {
    let score = 0;
    const reasons: MatchReason[] = [];

    const matchedMoods = fragrance.moods.filter((mood) => profile.moods.has(mood));
    for (const mood of matchedMoods) score += profile.moods.get(mood) ?? 0;
    if (matchedMoods.length > 0) {
      reasons.push({
        kind: "mood",
        text: `Reads as ${listPhrase(matchedMoods.map((mood) => MOOD_LABEL[mood]))}.`,
      });
    }

    const matchedFamilies = fragrance.families.filter((family) => profile.families.has(family));
    for (const family of matchedFamilies) score += profile.families.get(family) ?? 0;
    if (matchedFamilies.length > 0) {
      reasons.push({
        kind: "family",
        text: `Sits in the ${listPhrase(
          matchedFamilies.map((family) => FAMILY_LABEL[family]),
        )} world you chose.`,
      });
    }

    const matchedNotes = fragrance.notes.filter((note) => profile.notes.has(note.id));
    for (const note of matchedNotes) score += profile.notes.get(note.id) ?? 0;
    if (matchedNotes.length > 0) {
      // Each note is named where it actually sits, so a base note is never
      // described as part of the opening.
      const byStage = STAGE_ORDER.flatMap((stage) => {
        const named = matchedNotes
          .filter((note) => note.stage === stage)
          .map((note) => NOTES[note.id as NoteId]?.name.toLowerCase() ?? note.id);
        return named.length > 0 ? [`${listPhrase(named)} ${STAGE_PHRASE[stage]}`] : [];
      });

      reasons.push({ kind: "note", text: `Carries ${listPhrase(byStage)}.` });
    }

    return { fragrance, score, reasons };
  });

  return scored
    .filter((match) => match.score > 0)
    .sort((a, b) => b.score - a.score || a.fragrance.number - b.fragrance.number)
    .slice(0, limit);
}

/** True once every stage has an answer. */
export function isComplete(answers: Answers): boolean {
  return STAGES.every((stage) => Boolean(answers[stage.id]));
}
