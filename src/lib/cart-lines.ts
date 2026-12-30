/**
 * Cart arithmetic shared by the bag and checkout. Pure: every total comes from
 * handles, quantities and the price list alone.
 */

import { getFragrance } from "~/data/fragrances";
import { deliveryFeeFor, priceFor } from "~/data/prices";
import type { Fragrance } from "~/data/types";

export const MAX_QUANTITY = 10;

export type CartLine = { handle: string; quantity: number };

export type PricedLine = CartLine & {
  fragrance: Fragrance;
  unitPrice: number;
  lineTotal: number;
};

const clamp = (quantity: number) => Math.min(MAX_QUANTITY, Math.max(0, Math.floor(quantity)));

/** Keep only real fragrances with a sensible quantity; merge repeats. */
export function sanitizeLines(input: unknown): CartLine[] {
  if (!Array.isArray(input)) return [];
  const merged = new Map<string, number>();
  for (const item of input) {
    if (!item || typeof item !== "object") continue;
    const { handle, quantity } = item as Record<string, unknown>;
    if (typeof handle !== "string" || !getFragrance(handle)) continue;
    if (typeof quantity !== "number" || !Number.isFinite(quantity)) continue;
    merged.set(handle, clamp((merged.get(handle) ?? 0) + quantity));
  }
  return [...merged].filter(([, q]) => q > 0).map(([handle, quantity]) => ({ handle, quantity }));
}

export function priceLines(lines: CartLine[]): PricedLine[] {
  return lines.flatMap((line) => {
    const fragrance = getFragrance(line.handle);
    if (!fragrance) return [];
    const unitPrice = priceFor(line.handle);
    return [{ ...line, fragrance, unitPrice, lineTotal: unitPrice * line.quantity }];
  });
}

export function subtotalOf(lines: PricedLine[]): number {
  return lines.reduce((sum, line) => sum + line.lineTotal, 0);
}

export type Totals = { subtotal: number; delivery: number; total: number };

/** Bottles, plus the city's delivery charge when there is anything to deliver. */
export function totalsOf(lines: PricedLine[], city: string): Totals {
  const subtotal = subtotalOf(lines);
  const delivery = subtotal > 0 ? deliveryFeeFor(city) : 0;
  return { subtotal, delivery, total: subtotal + delivery };
}
