"use client";

import { useState } from "react";

import { CollectionLabel, PriceTag, PreviewCommerceNote } from "~/components/commerce/PriceTag";
import { FragranceImage } from "~/components/editorial/FragranceVisual";
import { ButtonLink } from "~/components/ui/Button";
import { CarouselArrows } from "~/components/ui/CarouselControls";
import { GENERATED_FOCUS_IMAGES } from "~/data/focus-images.generated";
import { notesAtStage } from "~/data/fragrances";
import type { CatalogEntry } from "~/lib/catalog";
import type { StorefrontMode } from "~/lib/mode";

const STAGES = [
  { key: "top", label: "Opening" },
  { key: "heart", label: "Heart" },
  { key: "base", label: "Base" },
] as const;

/** What each "In focus" photograph shows. Add a line when a photo is added. */
const FOCUS_ALT: Record<string, string> = {
  almas: "A bottle of Almas on moss among lemons, limes and white flowers, lit by sun through the leaves.",
  zulaikha: "A bottle of Zulaikha lying on grass among red roses, jasmine, lime, honeycomb and amber.",
  dilkash: "A bottle of Dilkash reflected in a pool of sky, ringed by grass, pink roses and wildflowers.",
  fateh: "A man's hand holding Fateh in a wood-panelled study, a fire and a glass on the table behind.",
  kohsar: "A bottle of Kohsar standing on a grassy hilltop with berries and white flowers under a blue sky.",
  karwan: "A hand lifting Karwan from tall golden grass in low evening sun.",
  "laila-majnu": "Two hands passing Laila Majnu between them in front of an old green door.",
  naqsh: "A bottle of Naqsh in a net bag with pink roses, irises, honeycomb and amber.",
  zarkash: "A bottle of Zarkash on a picnic blanket with limes, passion fruit and sunglasses.",
};

/**
 * The section's picture: the fragrance's own "In focus" photograph when one
 * has been supplied, otherwise its packshot. Both sit in the same square frame,
 * so stepping between fragrances never moves the text beside it.
 */
function FocusVisual({ entry }: { entry: CatalogEntry }) {
  const { fragrance } = entry;
  const photo = GENERATED_FOCUS_IMAGES.find((image) => image.handle === fragrance.handle);
  const sizes = "(min-width: 1024px) 44vw, 92vw";

  if (!photo) {
    return (
      <FragranceImage
        key={fragrance.handle}
        fragrance={fragrance}
        image={entry.commerce?.featuredImage}
        slot="hero"
        shape="square"
        showNumber={false}
        sizes={sizes}
        className="rise"
      />
    );
  }

  return (
    <div key={fragrance.handle} className="rise bg-mist relative aspect-square overflow-hidden">
      <picture>
        <source type="image/avif" srcSet={photo.avif} sizes={sizes} />
        <source type="image/webp" srcSet={photo.webp} sizes={sizes} />
        <img
          src={photo.src}
          srcSet={photo.srcset}
          sizes={sizes}
          alt={FOCUS_ALT[fragrance.handle] ?? `${fragrance.name}, photographed for the house`}
          width={photo.width}
          height={photo.height}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
        />
      </picture>
    </div>
  );
}

/**
 * One fragrance at a time, in full. Manual controls only — the section never
 * advances on its own, so nothing moves while it is being read.
 */
export function FeaturedStory({
  entries,
  mode,
}: {
  entries: CatalogEntry[];
  mode: StorefrontMode;
}) {
  const [index, setIndex] = useState(0);
  const entry = entries[index];

  if (!entry) return null;
  const { fragrance } = entry;

  return (
    <section
      className="band bg-linen"
      aria-labelledby="featured-heading"
      aria-live="polite"
    >
      <div className="shell">
        <div className="flex items-end justify-between gap-6">
          <div>
            <p className="type-eyebrow text-gold-ink">In focus</p>
          </div>
          <CarouselArrows
            label="featured fragrance"
            canPrev
            canNext
            onPrev={() => setIndex((current) => (current - 1 + entries.length) % entries.length)}
            onNext={() => setIndex((current) => (current + 1) % entries.length)}
          />
        </div>

        <div className="mt-10 grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-24">
          <FocusVisual entry={entry} />

          <div>
            <CollectionLabel entry={entry} />

            <h2 id="featured-heading" className="type-title text-ink mt-4 text-[clamp(1.75rem,3.4vw,2.75rem)]">
              {fragrance.name}
            </h2>
            <p className="text-gold-ink mt-2 text-base">{fragrance.meaning}</p>

            <p className="type-display-lg text-ink mt-8 text-[clamp(1.5rem,2.4vw,2rem)]">
              “{fragrance.tagline}”
            </p>

            <p className="prose-editorial mt-6">{fragrance.story}</p>

            <dl className="border-ink/15 mt-10 grid gap-6 border-t pt-8 sm:grid-cols-3">
              {STAGES.map((stage) => (
                <div key={stage.key}>
                  <dt className="type-eyebrow text-gold-ink">{stage.label}</dt>
                  <dd className="text-ink mt-1.5 text-sm leading-relaxed">
                    {notesAtStage(fragrance, stage.key)
                      .map((note) => note.phrasing)
                      .join(", ")}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mt-10 flex flex-wrap items-center gap-6">
              <ButtonLink to={`/products/${fragrance.handle}`} size="lg">
                Discover {fragrance.name}
              </ButtonLink>
              {mode === "live" ? <PriceTag entry={entry} /> : <PreviewCommerceNote />}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
