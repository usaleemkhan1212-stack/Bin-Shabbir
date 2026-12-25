/**
 * Homepage hero banners.
 *
 * The artwork lives in `Hero Section Banners/` and is turned into responsive
 * files by `npm run brand:banners`, which names each one by the fragrance in
 * its filename. This file only decides the order, the words for screen
 * readers, and where each banner leads.
 *
 * The banners carry their own headline text, so the alt text repeats it.
 * Like everything in `app/data/`, banners must not carry a price, stock level
 * or delivery promise — Shopify owns those.
 */

import { GENERATED_BANNERS, type GeneratedBanner } from "./banners.generated";

export type HomeBanner = GeneratedBanner & {
  /** What the image shows, including any words printed on it. */
  alt: string;
  /** The fragrance the banner features, shown on its button. */
  name: string;
  href: string;
};

const COPY: Record<string, { name: string; alt: string }> = {
  dilkash: {
    name: "Dilkash",
    alt: "A bottle of Dilkash on a stone pedestal among pink roses by a lake at sunset. Text: Let Dilkash become your signature scent.",
  },
  zulaikha: {
    name: "Zulaikha",
    alt: "A woman smiling in the sun, holding a bottle of Zulaikha from a car window. Text: Soft. Radiant. Unforgettable.",
  },
  karwan: {
    name: "Karwan",
    alt: "A bottle of Karwan resting on desert sand between driftwood. Text: Bold. Refined. Timeless.",
  },
};

const ORDER = ["dilkash", "zulaikha", "karwan"];

export const HOME_BANNERS: HomeBanner[] = GENERATED_BANNERS.filter((banner) => COPY[banner.handle])
  .sort((a, b) => ORDER.indexOf(a.handle) - ORDER.indexOf(b.handle))
  .map((banner) => ({
    ...banner,
    ...COPY[banner.handle],
    href: `/products/${banner.handle}`,
  }));
