"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";

import { cx } from "~/lib/cx";

const BUTTON =
  "inline-flex h-11 w-11 items-center justify-center border border-ink/25 text-ink " +
  "transition-colors duration-500 hover:border-ink hover:bg-ink hover:text-paper " +
  "disabled:pointer-events-none disabled:opacity-30";

export function CarouselArrows({
  canPrev,
  canNext,
  onPrev,
  onNext,
  label,
  className,
}: {
  canPrev: boolean;
  canNext: boolean;
  onPrev: () => void;
  onNext: () => void;
  /** Named so two carousels on one page have distinct controls. */
  label: string;
  className?: string;
}) {
  return (
    <div className={cx("flex items-center gap-2", className)}>
      <button type="button" onClick={onPrev} disabled={!canPrev} aria-label={`Previous ${label}`} className={BUTTON}>
        <ArrowLeft size={17} strokeWidth={1.5} aria-hidden="true" />
      </button>
      <button type="button" onClick={onNext} disabled={!canNext} aria-label={`Next ${label}`} className={BUTTON}>
        <ArrowRight size={17} strokeWidth={1.5} aria-hidden="true" />
      </button>
    </div>
  );
}

/** Progress indicators that are also controls. */
export function CarouselDots({
  count,
  selected,
  onSelect,
  label,
  names,
  className,
}: {
  count: number;
  selected: number;
  onSelect: (index: number) => void;
  label: string;
  /** Accessible name per slide, so the dots are not "slide 3". */
  names?: string[];
  className?: string;
}) {
  if (count <= 1) return null;

  return (
    <div role="tablist" aria-label={label} className={cx("flex items-center gap-2", className)}>
      {Array.from({ length: count }, (_, index) => (
        <button
          key={index}
          type="button"
          role="tab"
          aria-selected={index === selected}
          aria-label={names?.[index] ?? `${label} ${index + 1}`}
          onClick={() => onSelect(index)}
          className="group flex h-8 items-center px-0.5"
        >
          <span
            className={cx(
              "h-px transition-all duration-500",
              index === selected
                ? "bg-ink w-10"
                : "bg-ink/20 group-hover:bg-ink/50 w-5",
            )}
          />
        </button>
      ))}
    </div>
  );
}
