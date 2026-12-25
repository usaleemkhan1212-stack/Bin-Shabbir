import { ArrowRight } from "lucide-react";
import { Link } from "~/components/ui/Link";

import { PriceTag, PreviewCommerceNote } from "~/components/commerce/PriceTag";
import { FragranceImage } from "~/components/editorial/FragranceVisual";
import { GENERATED_CARD_IMAGES } from "~/data/card-images.generated";
import { GENERATED_FOCUS_IMAGES } from "~/data/focus-images.generated";
import { getCollectionById, notesAtStage } from "~/data/fragrances";
import type { CatalogEntry } from "~/lib/catalog";
import { cx } from "~/lib/cx";
import type { StorefrontMode } from "~/lib/mode";

const SIZES = "(min-width: 1024px) 30vw, (min-width: 640px) 46vw, 50vw";

/**
 * The catalogue card.
 *
 * At rest it shows the bottle among its notes, from `Products/Products with
 * notes/` (or, for a fragrance without one, the packshot drawn close on
 * white). On hover it gives way to the fragrance's own scene from `In focus/` — the world the
 * fragrance belongs to — and a "Discover" bar rises from the bottom edge.
 * Keyboard focus raises the same bar. Below the frame: the name, what it
 * means, the line it is known by, and its opening notes.
 */
export function FragranceCard({
  entry,
  mode,
  priority = false,
  className,
}: {
  entry: CatalogEntry;
  mode: StorefrontMode;
  priority?: boolean;
  className?: string;
}) {
  const { fragrance } = entry;
  const card = GENERATED_CARD_IMAGES.find(
    (image) => image.handle === fragrance.handle,
  );
  const scene = GENERATED_FOCUS_IMAGES.find(
    (image) => image.handle === fragrance.handle,
  );
  const opening = notesAtStage(fragrance, "top")
    .map((note) => note.phrasing)
    .join(" · ");

  return (
    <article className={cx("group relative h-full", className)}>
      <Link
        to={`/products/${fragrance.handle}`}
        prefetch="intent"
        className="flex h-full flex-col focus-visible:outline-none"
      >
        <div className="bg-cloud group-has-focus-visible:outline-ink relative overflow-hidden outline-offset-4 group-has-focus-visible:outline-1">
          {card ? (
            <picture>
              <source type="image/avif" srcSet={card.avif} sizes={SIZES} />
              <source type="image/webp" srcSet={card.webp} sizes={SIZES} />
              <img
                src={card.src}
                srcSet={card.srcset}
                sizes={SIZES}
                alt={`${fragrance.name} bottle among its notes`}
                width={card.width}
                height={card.height}
                loading={priority ? "eager" : "lazy"}
                fetchPriority={priority ? "high" : undefined}
                decoding="async"
                className="block aspect-[4/5] h-auto w-full object-cover transition-transform duration-[1400ms] ease-[var(--ease-editorial)] motion-safe:group-hover:scale-[1.04]"
              />
            </picture>
          ) : (
            /* The packshot, drawn in: the bottle sits in the middle third of a
              square photograph, so a gentle zoom makes it the subject. */
            <FragranceImage
              fragrance={fragrance}
              image={entry.commerce?.featuredImage}
              slot="primary"
              shape="portrait"
              priority={priority}
              sizes={SIZES}
              className="scale-[1.18] transition-transform duration-[1400ms] ease-[var(--ease-editorial)] motion-safe:group-hover:scale-[1.24]"
            />
          )}

          {/* The fragrance's scene, revealed on hover. */}
          {scene ? (
            <picture aria-hidden="true">
              <source type="image/avif" srcSet={scene.avif} sizes={SIZES} />
              <source type="image/webp" srcSet={scene.webp} sizes={SIZES} />
              <img
                src={scene.src}
                srcSet={scene.srcset}
                sizes={SIZES}
                alt=""
                width={scene.width}
                height={scene.height}
                loading="lazy"
                decoding="async"
                className="absolute inset-0 h-full w-full scale-[1.06] object-cover opacity-0 transition-[opacity,transform] duration-[1100ms] ease-[var(--ease-editorial)] group-hover:scale-100 group-hover:opacity-100"
              />
            </picture>
          ) : null}

          <span className="type-eyebrow bg-paper/90 text-ink absolute top-4 left-4 hidden px-2.5 py-1.5 text-[9px] backdrop-blur-sm sm:block">
            {getCollectionById(fragrance.collection).navLabel}
          </span>

          <span
            aria-hidden="true"
            className="type-eyebrow bg-forest-deep/92 text-paper absolute inset-x-0 bottom-0 flex translate-y-full items-center opacity-0 group-hover:opacity-100 group-has-focus-visible:opacity-100 justify-center gap-2 py-4 text-[10px] backdrop-blur-sm transition-[transform,opacity] duration-700 ease-[var(--ease-editorial)] group-hover:translate-y-0 group-has-focus-visible:translate-y-0"
          >
            Discover {fragrance.name}
            <ArrowRight size={12} strokeWidth={1.5} />
          </span>
        </div>

        <div className="flex flex-1 flex-col items-center px-2 pt-7 text-center">
          <h3 className="type-title text-ink text-[0.95rem] sm:text-[1.2rem]">
            {fragrance.name}
          </h3>
          <p className="text-gold-ink mt-1.5 text-[12px] tracking-[0.04em] sm:text-[13px]">
            {fragrance.meaning}
          </p>

          <span aria-hidden="true" className="bg-gold/60 mt-5 block h-px w-8" />

          <p className="text-ink mt-5 max-w-[19rem] text-[13px] leading-snug sm:text-[15px]">
            {fragrance.tagline}
          </p>
          {opening ? (
            <p className="text-ink-faint mt-3 max-w-[19rem] text-[11px] leading-relaxed sm:text-[12px]">
              {opening}
            </p>
          ) : null}

          <div className="mt-auto min-h-5 pt-4">
            {mode === "live" ? (
              <PriceTag entry={entry} />
            ) : (
              <PreviewCommerceNote className="text-[9px]" />
            )}
          </div>
        </div>
      </Link>
    </article>
  );
}
