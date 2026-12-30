"use client";

import { Minus, Plus, X } from "lucide-react";

import { Link } from "~/components/ui/Link";
import { GENERATED_CARD_IMAGES } from "~/data/card-images.generated";
import { DELIVERY_FEES, SIZE_LABEL } from "~/data/prices";
import { MAX_QUANTITY, useCart, type PricedLine } from "~/lib/cart";
import { cx } from "~/lib/cx";
import { formatRupees } from "~/lib/money";

/** The bottle among its notes, small, for a cart line. */
export function LineThumb({ handle, name, className }: { handle: string; name: string; className?: string }) {
  const card = GENERATED_CARD_IMAGES.find((image) => image.handle === handle);
  return (
    <div className={cx("bg-linen aspect-[4/5] shrink-0 overflow-hidden", className)}>
      {card ? (
        <picture>
          <source type="image/avif" srcSet={card.avif} sizes="6rem" />
          <source type="image/webp" srcSet={card.webp} sizes="6rem" />
          <img
            src={card.src}
            srcSet={card.srcset}
            sizes="6rem"
            alt={name}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover"
          />
        </picture>
      ) : null}
    </div>
  );
}

export function QuantityStepper({
  quantity,
  onChange,
  label,
  min = 1,
}: {
  quantity: number;
  onChange: (quantity: number) => void;
  label: string;
  min?: number;
}) {
  return (
    <div className="border-border inline-flex items-center border" role="group" aria-label={label}>
      <button
        type="button"
        aria-label="Decrease quantity"
        onClick={() => onChange(quantity - 1)}
        disabled={quantity <= min}
        className="text-ink-soft hover:text-forest inline-flex size-9 items-center justify-center transition-colors disabled:opacity-35"
      >
        <Minus size={13} strokeWidth={1.5} aria-hidden="true" />
      </button>
      <span className="text-ink w-8 text-center text-sm tabular-nums" aria-live="polite">
        {quantity}
      </span>
      <button
        type="button"
        aria-label="Increase quantity"
        onClick={() => onChange(quantity + 1)}
        disabled={quantity >= MAX_QUANTITY}
        className="text-ink-soft hover:text-forest inline-flex size-9 items-center justify-center transition-colors disabled:opacity-35"
      >
        <Plus size={13} strokeWidth={1.5} aria-hidden="true" />
      </button>
    </div>
  );
}

function Line({ line, onNavigate, editable }: { line: PricedLine; onNavigate?: () => void; editable: boolean }) {
  const { setQuantity, remove } = useCart();
  const { fragrance } = line;

  return (
    <li className="border-border flex gap-4 border-b py-5 first:pt-0 sm:gap-5">
      <Link to={`/products/${fragrance.handle}`} onClick={onNavigate} className="block w-20 sm:w-24">
        <LineThumb handle={fragrance.handle} name={fragrance.name} />
      </Link>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link
              to={`/products/${fragrance.handle}`}
              onClick={onNavigate}
              className="type-title text-ink hover:text-gold-ink text-[0.95rem] transition-colors"
            >
              {fragrance.name}
            </Link>
            <p className="text-gold-ink mt-0.5 text-[12px]">{fragrance.meaning}</p>
            <p className="text-ink-faint mt-1 text-[12px]">
              {SIZE_LABEL} · {formatRupees(line.unitPrice)}
            </p>
          </div>
          <p className="text-ink shrink-0 text-sm tabular-nums">{formatRupees(line.lineTotal)}</p>
        </div>

        {editable ? (
          <div className="mt-auto flex items-center justify-between gap-3 pt-3">
            <QuantityStepper
              quantity={line.quantity}
              onChange={(quantity) => setQuantity(fragrance.handle, quantity)}
              label={`Quantity of ${fragrance.name}`}
            />
            <button
              type="button"
              onClick={() => remove(fragrance.handle)}
              className="text-ink-faint hover:text-ink inline-flex items-center gap-1 text-[11px] tracking-[0.14em] uppercase transition-colors"
            >
              <X size={12} strokeWidth={1.5} aria-hidden="true" />
              Remove
            </button>
          </div>
        ) : (
          <p className="text-ink-soft mt-auto pt-2 text-[12px]">Quantity {line.quantity}</p>
        )}
      </div>
    </li>
  );
}

export function CartLines({
  lines,
  onNavigate,
  editable = true,
}: {
  lines: PricedLine[];
  onNavigate?: () => void;
  editable?: boolean;
}) {
  return (
    <ul>
      {lines.map((line) => (
        <Line key={line.handle} line={line} onNavigate={onNavigate} editable={editable} />
      ))}
    </ul>
  );
}

/** The bag's subtotal and both delivery charges; checkout adds the right one. */
export function CartSummary({ subtotal, className }: { subtotal: number; className?: string }) {
  return (
    <div className={className}>
      <div className="flex items-baseline justify-between">
        <span className="type-eyebrow text-ink">Subtotal</span>
        <span className="text-ink text-lg tabular-nums">{formatRupees(subtotal)}</span>
      </div>
      <dl className="border-border mt-3 grid gap-2 border-t pt-3 text-sm">
        <div className="flex justify-between">
          <dt className="text-ink-soft">Delivery in Lahore</dt>
          <dd className="text-ink tabular-nums">{formatRupees(DELIVERY_FEES.lahore)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-ink-soft">Delivery to other cities</dt>
          <dd className="text-ink tabular-nums">{formatRupees(DELIVERY_FEES.otherCities)}</dd>
        </div>
      </dl>
      <p className="text-ink-faint mt-3 text-[12px] leading-relaxed">
        Delivery is added at checkout. Orders are placed on WhatsApp.
      </p>
    </div>
  );
}
