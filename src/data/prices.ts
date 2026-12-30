/**
 * Prices, in whole Pakistani rupees, for one 50 ml bottle.
 *
 * The house range is Rs 4,000 – 5,000. Within it, each fragrance is placed by
 * how costly its documented notes are to source: oud, saffron and iris at the
 * top; rose, jasmine, neroli, sandalwood and ambergris next; resins (amber,
 * labdanum, benzoin, incense), vetiver, oakmoss, leather and vanilla after;
 * citrus, fruit, green notes and musk the least. Change a figure here and it
 * changes everywhere: cards, product pages, Scent Studio, bag, checkout and
 * the WhatsApp message.
 */

export const CURRENCY = "PKR";

/** The one size the house sells today. */
export const SIZE_LABEL = "50 ml";

/** Delivery charge per order, whatever the number of bottles, by city. */
export const DELIVERY_FEES = { lahore: 200, otherCities: 300 } as const;

/** Lahore however people write it: "Lahore", "lahore cantt", "LHR", "لاہور". */
export function isLahore(city: string): boolean {
  return /^(lahore?\b|lhr\b|لاہور|لاهور)/i.test(city.trim());
}

export function deliveryFeeFor(city: string): number {
  return isLahore(city) ? DELIVERY_FEES.lahore : DELIVERY_FEES.otherCities;
}

const DEFAULT_PRICE = 4000;

const PRICES: Record<string, number> = {
  // Saffron, iris, rose and sandalwood: the richest list in the house.
  naqsh: 5000,
  // Oud and saffron with black rose and leather.
  "laila-majnu": 5000,
  // Oud and rose over incense, labdanum and benzoin.
  karwan: 5000,
  // Neroli, rose and sandalwood with patchouli and amber.
  zulaikha: 4750,
  // Rose absolute with golden oud.
  dilkash: 4750,
  // Ambergris, jasmine and oakmoss over a fruit opening.
  fateh: 4500,
  // Resinous oud, led by passion fruit and citrus.
  zarkash: 4500,
  // Green tea and water lily over sandalwood and vetiver.
  kohsar: 4250,
  // Citrus, white florals and musk: the lightest list.
  almas: 4000,
};

export function priceFor(handle: string): number {
  return PRICES[handle] ?? DEFAULT_PRICE;
}
