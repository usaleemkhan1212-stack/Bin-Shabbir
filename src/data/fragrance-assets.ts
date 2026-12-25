/**
 * Central image mapping for the catalogue.
 *
 * Three sources feed it, in this order of precedence:
 *
 *   1. Shopify product media — when a store is connected, it wins. Images are
 *      then managed in Shopify admin and this file stays empty. The merge
 *      happens in `app/lib/catalog.ts`.
 *   2. `product-images.generated.ts` — built by `npm run brand:products` from
 *      the originals in `product-photography/`, with responsive AVIF/WebP/JPEG
 *      derivatives. Never edited by hand.
 *   3. `product-images.ts` — hand-held alt text and framing, merged over the
 *      generated mapping.
 *
 * With none of the three, the slot is `null` and the storefront renders a
 * designed editorial composition in its place (see
 * `app/components/editorial/FragranceVisual.tsx`). Nothing shows a broken
 * image, a grey skeleton, or a stand-in bottle pretending to be the real thing.
 *
 * Slots are semantic, not positional: `hero` is the wider featured crop,
 * `primary` the packshot used on cards and carousels, `mobile` only exists
 * where a portrait crop is genuinely different from `primary`.
 */

import { FRAGRANCES } from "./fragrances";
import { GENERATED_PRODUCT_IMAGES } from "./product-images.generated";
import { treatmentFor } from "./product-images";

export type AssetSlot = "hero" | "primary" | "gallery" | "lifestyle" | "collectionThumb" | "mobile";

export type ImageAsset = {
  /** Raster fallback, used as the `<img src>`. */
  src: string;
  /** Describe the photograph, not the fragrance. Leave accurate or leave empty. */
  alt: string;
  /** Intrinsic size of `src`, so the browser can reserve the space. */
  width: number;
  height: number;
  /** `srcset` for the fallback format. Absent on single-size images. */
  srcset?: string;
  /** Modern-format `srcset`s, offered ahead of the fallback. */
  avif?: string;
  webp?: string;
};

export type FragranceAssets = {
  hero: ImageAsset | null;
  primary: ImageAsset | null;
  gallery: ImageAsset[];
  lifestyle: ImageAsset | null;
  collectionThumb: ImageAsset | null;
  mobile: ImageAsset | null;
};

/** An entry with every slot empty — the current state for all nine. */
function pending(): FragranceAssets {
  return {
    hero: null,
    primary: null,
    gallery: [],
    lifestyle: null,
    collectionThumb: null,
    mobile: null,
  };
}

/** Applies the hand-written alt override for a slot, where one exists. */
function withAlt(
  handle: string,
  slot: AssetSlot,
  asset: ImageAsset | null | undefined,
): ImageAsset | null {
  if (!asset) return null;
  const override = treatmentFor(handle).alt?.[slot];
  return override ? { ...asset, alt: override } : asset;
}

/**
 * The generated mapping, with hand-written alt text merged over it. Slots with
 * no photography stay `null` so the drawn composition still stands in.
 */
export const FRAGRANCE_ASSETS: Record<string, FragranceAssets> = Object.fromEntries(
  FRAGRANCES.map((fragrance) => {
    const generated = GENERATED_PRODUCT_IMAGES[fragrance.handle] ?? {};
    const handle = fragrance.handle;

    return [
      handle,
      {
        hero: withAlt(handle, "hero", generated.hero),
        primary: withAlt(handle, "primary", generated.primary),
        // A gallery alt override applies to every view in the gallery, so it is
        // only worth setting when all the views show the same thing.
        gallery: (generated.gallery ?? []).map((asset) => withAlt(handle, "gallery", asset) ?? asset),
        lifestyle: withAlt(handle, "lifestyle", generated.lifestyle),
        collectionThumb: withAlt(handle, "collectionThumb", generated.collectionThumb),
        mobile: withAlt(handle, "mobile", generated.mobile),
      } satisfies FragranceAssets,
    ];
  }),
);

/** Brand-level imagery, used by the journal and story sections. */
export const BRAND_ASSETS = {
  /** The one piece of real photography on the sheet: emerald silk. */
  silk: {
    src: "/brand/silk.webp",
    alt: "Emerald silk, from the Bin Shabbir logo sheet",
    width: 1600,
    height: 914,
  } satisfies ImageAsset,
  logotype: "/brand/logotype.svg",
  logomark: "/brand/logomark.svg",
  /** Alpha-only master, for tinting the mark with CSS `mask-image`. */
  logotypeMask: "/brand/logotype-mask.png",
  /** Journal / Instagram tiles. Empty until real brand images are supplied. */
  journal: [] as ImageAsset[],
};

export function assetsFor(handle: string): FragranceAssets {
  return FRAGRANCE_ASSETS[handle] ?? pending();
}

/** True while a fragrance has no photography of any kind. */
export function awaitingPhotography(handle: string): boolean {
  const assets = assetsFor(handle);
  return (
    !assets.hero &&
    !assets.primary &&
    !assets.lifestyle &&
    !assets.collectionThumb &&
    !assets.mobile &&
    assets.gallery.length === 0
  );
}

/** How many of the nine still have no photography. Shown in the preview banner. */
export function photographyPending(): number {
  return FRAGRANCES.filter((fragrance) => awaitingPhotography(fragrance.handle)).length;
}
