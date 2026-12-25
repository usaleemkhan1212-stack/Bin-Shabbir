/**
 * Content model for the Bin Shabbir catalogue.
 *
 * Everything here is editorial: names, meanings, stories, taglines and note
 * structures, all taken from the Master Brand Document. Commerce facts —
 * price, currency, inventory, variants, availability — never live in this
 * file. Those come from Shopify at request time (see `app/lib/catalog.ts`),
 * so the two can never drift.
 */

/** The three collections in the master document. */
export type CollectionId = "female" | "male" | "unisex";

/** Where a note sits in the pyramid. */
export type NoteStage = "top" | "heart" | "base";

/** Broad scent families, used by the library filters and the explorer. */
export type ScentFamily = "fresh" | "floral" | "woody" | "spicy";

/** Mood vocabulary shared by the homepage aura picker and the Scent Studio. */
export type Mood = "fresh" | "bold" | "romantic" | "mysterious" | "grounded" | "radiant";

/**
 * A single note reference on a fragrance. `id` keys into `NOTES` so the
 * constellation can link fragrances that share an ingredient.
 */
export type FragranceNote = {
  id: string;
  stage: NoteStage;
  /** How the master document words it on this particular fragrance. */
  phrasing: string;
};

/**
 * A note in the shared ingredient vocabulary. These power the Scent
 * Constellation: selecting one highlights every fragrance that carries it.
 */
export type Note = {
  id: string;
  name: string;
  /** One evocative line. Written for this brand, not a dictionary gloss. */
  description: string;
  family: ScentFamily;
};

/**
 * Per-fragrance colour identity. The storefront is light throughout, so `tint`
 * and `wash` are pale canvas values and `ink` is the only value dark enough
 * for text. Every pairing here is checked for contrast on the ivory canvas.
 */
export type FragrancePalette = {
  /** Pale field colour for cards and section backgrounds. */
  tint: string;
  /** A second, slightly deeper pale tone for gradients and layering. */
  wash: string;
  /** Saturated accent for rules, dots and small marks. */
  accent: string;
  /** Dark enough for body text on `tint`. */
  ink: string;
};

/**
 * Editorial description of one fragrance. `handle` is the Shopify product
 * handle: it is how this record is matched to live commerce data, so it must
 * equal the handle on the matching Shopify product.
 */
export type Fragrance = {
  /** Catalogue position, 01–09, as numbered in the master document. */
  number: number;
  handle: string;
  name: string;
  /** Translation of the name, e.g. "Light of Diamond". */
  meaning: string;
  collection: CollectionId;
  /** The one-line tagline approved for packaging and social. */
  tagline: string;
  /** The designer fragrance this is an impression of. */
  impressionOf: string;
  /** Opening sentences of the product story. */
  story: string;
  /** A second paragraph describing how the fragrance behaves on skin. */
  composition: string;
  notes: FragranceNote[];
  families: ScentFamily[];
  moods: Mood[];
  palette: FragrancePalette;
};

/** Editorial framing for a collection, from section 05 of the master document. */
export type Collection = {
  id: CollectionId;
  /** Shopify collection handle. */
  handle: string;
  /** Plain label used in navigation: "For Her", "For Him", "Unisex". */
  navLabel: string;
  /** Catalogue label: "Female Collection". */
  label: string;
  /** Editorial headline: "She Who Leaves a Mark". */
  headline: string;
  lede: string;
  palette: FragrancePalette;
};
