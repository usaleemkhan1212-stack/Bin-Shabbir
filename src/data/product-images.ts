/**
 * Hand-held adjustments to product photography.
 *
 * `product-images.generated.ts` is rebuilt from the originals by
 * `npm run brand:products` and is overwritten every run. This file is not, so
 * anything that needs a human eye lives here and is merged over the generated
 * mapping.
 *
 * Two things belong here:
 *
 *   alt — the generated default only names the product, which is true of a
 *   packshot but says nothing about what it shows. The entries below were
 *   written after looking at the photographs.
 *
 *   framing — a bottle that sits low, tall or off-centre in its frame will
 *   crop badly against a slot's aspect ratio. `objectPosition` moves the
 *   subject within the frame; `inset` pulls the photograph in from the frame's
 *   edges. Neither is needed for the current set: the build isolates each
 *   bottle from its white sweep and recentres it on a canvas of the slot's own
 *   shape, so every one already sits at the same scale and position.
 */

import type { AssetSlot } from "./fragrance-assets";

export type ImageTreatment = {
  /** CSS `object-position`, e.g. "50% 35%" to favour the top of the bottle. */
  objectPosition?: string;
  /**
   * Padding between the photograph and its frame, as a CSS length. With an
   * inset the fragrance's tint shows around the product, which suits a packshot
   * that still carries its own background. Leave unset for an isolated product
   * or a full-bleed photograph.
   */
  inset?: string;
  /** Per-slot alt text, replacing the generated default. */
  alt?: Partial<Record<AssetSlot, string>>;
};

/**
 * The nine share one bottle: frosted glass with chamfered shoulders, a faceted
 * clear cap, the calligraphy mark and wordmark at the shoulder, and the
 * fragrance's own name below it. Only that name differs between them, so each
 * description names it and then describes what is actually in the frame.
 */
function packshotAlt(name: string): string {
  return `${name} eau de parfum — a frosted glass bottle with a faceted cap and the Bin Shabbir mark, 50 ml`;
}

export const IMAGE_TREATMENTS: Record<string, ImageTreatment> = {
  almas: { alt: { primary: packshotAlt("Almas") } },
  zulaikha: { alt: { primary: packshotAlt("Zulaikha") } },
  dilkash: { alt: { primary: packshotAlt("Dilkash") } },
  fateh: { alt: { primary: packshotAlt("Fateh") } },
  kohsar: { alt: { primary: packshotAlt("Kohsar") } },
  karwan: { alt: { primary: packshotAlt("Karwan") } },
  "laila-majnu": { alt: { primary: packshotAlt("Laila Majnu") } },
  naqsh: { alt: { primary: packshotAlt("Naqsh") } },
  zarkash: { alt: { primary: packshotAlt("Zarkash") } },
};

export function treatmentFor(handle: string): ImageTreatment {
  return IMAGE_TREATMENTS[handle] ?? {};
}
