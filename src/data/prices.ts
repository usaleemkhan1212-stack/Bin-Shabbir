/**
 * Prices — PLACEHOLDERS.
 *
 * Every fragrance is listed at Rs 4,000 for one 50 ml bottle until the house
 * confirms real prices. Change a figure here and it changes everywhere: cards,
 * product pages, the Scent Studio, the cart and checkout. Amounts are whole
 * Pakistani rupees.
 */

export const CURRENCY = "PKR";

/** The one size the house sells today. */
export const SIZE_LABEL = "50 ml";

const DEFAULT_PRICE = 4000;

/** Per-fragrance overrides, by handle. Anything not listed costs DEFAULT_PRICE. */
const OVERRIDES: Record<string, number> = {};

export function priceFor(handle: string): number {
  return OVERRIDES[handle] ?? DEFAULT_PRICE;
}
