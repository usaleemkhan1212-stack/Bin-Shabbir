export type Money = { amount: string; currencyCode: string };

/** "Rs 4,000" — whole rupees, grouped the way Pakistan reads them. */
export function formatRupees(amount: number): string {
  return `Rs ${Math.round(amount).toLocaleString("en-PK")}`;
}

export function formatPrice(money: Money): string {
  return formatRupees(Number.parseFloat(money.amount));
}

export function salePercent(price: Money, compareAtPrice: Money | null | undefined): number | null {
  if (!compareAtPrice) return null;
  const current = Number.parseFloat(price.amount);
  const compare = Number.parseFloat(compareAtPrice.amount);
  if (!Number.isFinite(current) || !Number.isFinite(compare) || compare <= current) return null;
  return Math.round(((compare - current) / compare) * 100);
}
