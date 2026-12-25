/**
 * The catalogue: editorial content joined to prices.
 *
 * Editorial (name, meaning, tagline, story, notes, palette) comes from
 * `src/data/fragrances.ts`; the price comes from `src/data/prices.ts`. Pages
 * read products through here, so the two halves meet in one place.
 */

import { FRAGRANCES, fragrancesInCollection, getCollection, getFragrance } from "~/data/fragrances";
import { CURRENCY, SIZE_LABEL, priceFor } from "~/data/prices";
import type { CollectionId, Fragrance } from "~/data/types";
import type { Money } from "~/lib/money";

export type { Money } from "~/lib/money";

export type CatalogImage = {
  url: string;
  altText: string | null;
  width: number | null;
  height: number | null;
};

export type CatalogVariant = {
  id: string;
  title: string;
  availableForSale: boolean;
  price: Money;
  compareAtPrice: Money | null;
  selectedOptions: { name: string; value: string }[];
};

export type CommerceData = {
  id: string;
  title: string;
  availableForSale: boolean;
  minPrice: Money;
  maxPrice: Money;
  featuredImage: CatalogImage | null;
  images: CatalogImage[];
  variants: CatalogVariant[];
  descriptionHtml: string | null;
};

export type CatalogEntry = {
  fragrance: Fragrance;
  commerce: CommerceData | null;
};

/** The id a cart line uses for a fragrance's one size. */
export function variantId(handle: string) {
  return `${handle}-50ml`;
}

function commerceFor(fragrance: Fragrance): CommerceData {
  const price: Money = { amount: String(priceFor(fragrance.handle)), currencyCode: CURRENCY };
  return {
    id: fragrance.handle,
    title: fragrance.name,
    availableForSale: true,
    minPrice: price,
    maxPrice: price,
    featuredImage: null,
    images: [],
    variants: [
      {
        id: variantId(fragrance.handle),
        title: SIZE_LABEL,
        availableForSale: true,
        price,
        compareAtPrice: null,
        selectedOptions: [{ name: "Size", value: SIZE_LABEL }],
      },
    ],
    descriptionHtml: null,
  };
}

export function entryFor(fragrance: Fragrance): CatalogEntry {
  return { fragrance, commerce: commerceFor(fragrance) };
}

/** The full catalogue, in the master document's numbering. */
export function loadCatalog(): CatalogEntry[] {
  return FRAGRANCES.map(entryFor);
}

/** One collection's products, or all nine for the `all` pseudo-collection. */
export function loadCollection(
  handle: string,
): { fragrances: Fragrance[]; entries: CatalogEntry[] } | null {
  if (handle === "all") return { fragrances: FRAGRANCES, entries: loadCatalog() };
  const collection = getCollection(handle);
  if (!collection) return null;
  const fragrances = fragrancesInCollection(collection.id as CollectionId);
  return { fragrances, entries: fragrances.map(entryFor) };
}

/** One fragrance by handle, or `null` when it is not one of the nine. */
export function loadFragrance(handle: string): CatalogEntry | null {
  const fragrance = getFragrance(handle);
  return fragrance ? entryFor(fragrance) : null;
}
