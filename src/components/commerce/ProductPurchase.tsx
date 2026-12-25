"use client";

import { Check } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { QuantityStepper } from "~/components/commerce/CartLines";
import { SIZE_LABEL } from "~/data/prices";
import type { CatalogEntry } from "~/lib/catalog";
import { useCart } from "~/lib/cart";
import { cx } from "~/lib/cx";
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
  const buttonsRef = useRef<HTMLDivElement>(null);
  // Phones: the buttons sit below the photo and story, so a slim bar offers
  // them at the bottom of the screen until the real ones are in view.
  const [buttonsVisible, setButtonsVisible] = useState(true);

  useEffect(() => {
    const target = buttonsRef.current;
    if (!target) return;
    const observer = new IntersectionObserver(([entry]) => setButtonsVisible(entry?.isIntersecting ?? true));
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  const variant = entry.commerce?.variants[0];
  if (!variant) return null;
  const handle = entry.fragrance.handle;

  function addToBag() {
    add(handle, quantity);
    setAdded(true);
    openDrawer();
    window.setTimeout(() => setAdded(false), 2400);
  }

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

      <div ref={buttonsRef} className="mt-7 grid gap-3">
        <button
          type="button"
          onClick={addToBag}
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
      <div
        aria-hidden={buttonsVisible}
        inert={buttonsVisible}
        className={cx(
          "border-border bg-paper/95 fixed inset-x-0 bottom-0 z-30 border-t pb-[env(safe-area-inset-bottom)] backdrop-blur-md transition-transform duration-300 lg:hidden",
          buttonsVisible ? "translate-y-full" : "translate-y-0",
        )}
      >
        <div className="shell flex items-center justify-between gap-4 py-3">
          <div className="min-w-0">
            <p className="type-title text-ink truncate text-[0.9rem]">{entry.fragrance.name}</p>
            <p className="text-ink-soft text-[13px] tabular-nums">
              {formatPrice(variant.price)} · {SIZE_LABEL}
            </p>
          </div>
          <button
            type="button"
            onClick={addToBag}
            className="bg-forest text-paper hover:bg-forest-deep inline-flex h-12 shrink-0 items-center justify-center px-6 text-[11px] font-medium tracking-[0.2em] uppercase transition-colors"
          >
            {added ? "Added" : "Add to bag"}
          </button>
        </div>
      </div>
    </div>
  );
}
