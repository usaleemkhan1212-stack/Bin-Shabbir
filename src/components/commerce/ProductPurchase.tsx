"use client";

import { Check } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { QuantityStepper } from "~/components/commerce/CartLines";
import { SIZE_LABEL } from "~/data/prices";
import type { CatalogEntry } from "~/lib/catalog";
import { useCart } from "~/lib/cart";
import { formatPrice } from "~/lib/money";

/**
 * The purchase column: price, size, quantity, and two ways to buy. "Add to
 * bag" opens the bag; "Buy now" adds and goes straight to checkout.
 */
export function ProductPurchase({ entry }: { entry: CatalogEntry }) {
  const { add, openDrawer } = useCart();
  const router = useRouter();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const variant = entry.commerce?.variants[0];
  if (!variant) return null;
  const handle = entry.fragrance.handle;

  return (
    <div className="border-border mt-8 border-t pt-8">
      <p className="type-display-lg text-forest text-[1.75rem] tabular-nums">{formatPrice(variant.price)}</p>
      <p className="text-ink-faint mt-1 text-[12px]">Pay in cash when your order arrives.</p>

      <div className="mt-7">
        <p className="type-eyebrow text-ink-faint mb-3">Size</p>
        <span className="border-forest bg-forest text-paper inline-flex min-h-11 items-center justify-center border px-5 text-[12px] tracking-[0.1em] uppercase">
          {SIZE_LABEL} · Eau de parfum
        </span>
      </div>

      <div className="mt-7">
        <p className="type-eyebrow text-ink-faint mb-3">Quantity</p>
        <QuantityStepper quantity={quantity} onChange={setQuantity} label="Quantity" />
      </div>

      <div className="mt-7 grid gap-3">
        <button
          type="button"
          onClick={() => {
            add(handle, quantity);
            setAdded(true);
            openDrawer();
            window.setTimeout(() => setAdded(false), 2400);
          }}
          className="bg-forest text-paper hover:bg-forest-deep inline-flex h-13 w-full items-center justify-center gap-2 text-[11px] font-medium tracking-[0.22em] uppercase transition-colors"
        >
          {added ? (
            <>
              <Check size={14} strokeWidth={1.5} aria-hidden="true" /> Added to bag
            </>
          ) : (
            "Add to bag"
          )}
        </button>
        <button
          type="button"
          onClick={() => {
            add(handle, quantity);
            router.push("/checkout");
          }}
          className="border-ink/80 text-ink hover:bg-ink hover:text-paper inline-flex h-13 w-full items-center justify-center border text-[11px] font-medium tracking-[0.22em] uppercase transition-colors"
        >
          Buy now
        </button>
      </div>
    </div>
  );
}
