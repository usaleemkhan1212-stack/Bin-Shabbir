import { getCollectionById } from "~/data/fragrances";
import type { CatalogEntry } from "~/lib/catalog";
import { cx } from "~/lib/cx";
import { formatPrice } from "~/lib/money";

/** Price display, from `src/data/prices.ts` through the catalogue. */
export function PriceTag({
  entry,
  className,
}: {
  entry: CatalogEntry;
  className?: string;
}) {
  const { commerce } = entry;
  if (!commerce) return null;

  const from = formatPrice(commerce.minPrice);
  const to = formatPrice(commerce.maxPrice);
  const ranged = commerce.minPrice.amount !== commerce.maxPrice.amount;

  return (
    <p className={cx("text-ink text-sm tabular-nums", className)}>
      {ranged ? `${from} – ${to}` : from}
      {!commerce.availableForSale ? (
        <span className="text-ink-faint ms-2 text-xs">Sold out</span>
      ) : null}
    </p>
  );
}

/** The line shown in place of price and purchase controls in preview mode. */
export function PreviewCommerceNote({ className }: { className?: string }) {
  return (
    <p className={cx("type-eyebrow text-ink-faint", className)}>Pricing at launch</p>
  );
}

/** Collection label, e.g. "Unisex Collection". */
export function CollectionLabel({ entry, className }: { entry: CatalogEntry; className?: string }) {
  return (
    <span className={cx("type-eyebrow text-ink-faint", className)}>
      {getCollectionById(entry.fragrance.collection).label}
    </span>
  );
}
