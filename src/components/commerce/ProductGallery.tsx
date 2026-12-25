"use client";

import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useEffect, useState } from "react";

import {
  FragranceImage,
  PhotographyPendingNote,
} from "~/components/editorial/FragranceVisual";
import { GENERATED_BOX_IMAGES } from "~/data/box-images.generated";
import { GENERATED_CARD_IMAGES } from "~/data/card-images.generated";
import { assetsFor } from "~/data/fragrance-assets";
import { GENERATED_FOCUS_IMAGES } from "~/data/focus-images.generated";
import type { Fragrance } from "~/data/types";
import type { CatalogImage } from "~/lib/catalog";
import { cx } from "~/lib/cx";

type GalleryImage = {
  key: string;
  alt: string;
  src: string;
  srcset?: string;
  webp?: string;
  avif?: string;
  width?: number;
  height?: number;
};

const MAIN_SIZES = "(min-width: 1024px) 34rem, 92vw";
const THUMB_SIZES = "(min-width: 1024px) 7rem, 22vw";

/**
 * The house's own photography for a fragrance, in gallery order: the bottle
 * among its notes, then its scene from `In focus/`, then any box shots.
 */
export function localGallery(fragrance: Fragrance): GalleryImage[] {
  const handle = fragrance.handle;
  const notes = GENERATED_CARD_IMAGES.find((image) => image.handle === handle);
  const scene = GENERATED_FOCUS_IMAGES.find((image) => image.handle === handle);
  const boxes = GENERATED_BOX_IMAGES.filter((image) => image.handle === handle);

  return [
    ...(notes
      ? [
          {
            ...notes,
            key: notes.src,
            alt: `${fragrance.name} bottle among its notes`,
          },
        ]
      : []),
    ...(scene
      ? [{ ...scene, key: scene.src, alt: `${fragrance.name} in its setting` }]
      : []),
    ...boxes.map((box, n) => ({
      ...box,
      key: box.src,
      alt:
        n === 0
          ? `${fragrance.name} with its box`
          : `${fragrance.name} with its box, view ${n + 1}`,
    })),
  ];
}

function Picture({
  image,
  sizes,
  className,
  priority = false,
}: {
  image: GalleryImage;
  sizes: string;
  className?: string;
  priority?: boolean;
}) {
  return (
    <picture>
      {image.avif ? (
        <source type="image/avif" srcSet={image.avif} sizes={sizes} />
      ) : null}
      {image.webp ? (
        <source type="image/webp" srcSet={image.webp} sizes={sizes} />
      ) : null}
      <img
        src={image.src}
        srcSet={image.srcset}
        sizes={sizes}
        alt={image.alt}
        width={image.width}
        height={image.height}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        decoding="async"
        className={className}
      />
    </picture>
  );
}

/**
 * Product gallery: one large image, and a row of thumbnails beneath it that
 * bring each one up. Click the large image for a full-screen view; arrow
 * keys step through it there.
 *
 * It shows the house's own photography first (see `localGallery`), then any
 * product media Shopify holds. With neither, the packshot stands in.
 */
export function ProductGallery({
  fragrance,
  images,
}: {
  fragrance: Fragrance;
  images: CatalogImage[];
}) {
  const gallery: GalleryImage[] = [
    ...localGallery(fragrance),
    ...images.map((image) => ({
      key: image.url,
      src: image.url,
      alt: image.altText ?? fragrance.name,
      width: image.width ?? undefined,
      height: image.height ?? undefined,
    })),
  ];

  const [index, setIndex] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const count = gallery.length;
  const active = gallery[Math.min(index, count - 1)];
  const step = (delta: number) =>
    setIndex((current) => (current + delta + count) % count);

  // A different fragrance starts at its first image.
  useEffect(() => setIndex(0), [fragrance.handle]);

  useEffect(() => {
    if (!zoomed) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setZoomed(false);
      if (event.key === "ArrowRight") step(1);
      if (event.key === "ArrowLeft") step(-1);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });

  if (count === 0) {
    const hasPhotograph = Boolean(assetsFor(fragrance.handle).primary);
    return (
      <div>
        <FragranceImage
          fragrance={fragrance}
          slot="primary"
          shape="portrait"
          sizes={MAIN_SIZES}
          priority
        />
        {hasPhotograph ? null : <PhotographyPendingNote className="mt-4" />}
      </div>
    );
  }

  return (
    <div>
      <div className="group bg-linen relative aspect-[4/5] w-full overflow-hidden">
        {/* Every image is stacked and the chosen one fades up, so switching
            never flashes an empty frame. */}
        {gallery.map((image, position) => (
          <div
            key={image.key}
            aria-hidden={position !== index}
            className={cx(
              "absolute inset-0 transition-opacity duration-500 ease-[var(--ease-editorial)]",
              position === index ? "opacity-100" : "opacity-0",
            )}
          >
            <Picture
              image={image}
              sizes={MAIN_SIZES}
              priority={position === 0}
              className="h-full w-full object-cover"
            />
          </div>
        ))}

        <button
          type="button"
          onClick={() => setZoomed(true)}
          aria-label={`View larger: ${active.alt}`}
          className="absolute inset-0 cursor-zoom-in"
        />

        {count > 1 ? (
          <>
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Previous image"
              className="bg-paper/85 text-ink hover:bg-paper absolute top-1/2 left-3 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
            >
              <ChevronLeft size={18} strokeWidth={1.5} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Next image"
              className="bg-paper/85 text-ink hover:bg-paper absolute top-1/2 right-3 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
            >
              <ChevronRight size={18} strokeWidth={1.5} aria-hidden="true" />
            </button>
            <p className="type-eyebrow bg-paper/85 text-ink pointer-events-none absolute right-3 bottom-3 px-2 py-1 text-[9px] backdrop-blur-sm">
              {index + 1} / {count}
            </p>
          </>
        ) : null}
      </div>

      {count > 1 ? (
        <ul className="mt-3 grid grid-cols-4 gap-3">
          {gallery.map((image, position) => (
            <li key={image.key}>
              <button
                type="button"
                onClick={() => setIndex(position)}
                aria-label={`Show image ${position + 1}: ${image.alt}`}
                aria-current={position === index ? "true" : undefined}
                className={cx(
                  "bg-linen relative block aspect-[4/5] w-full overflow-hidden transition-opacity",
                  position === index
                    ? "outline-ink outline-1 outline-offset-2"
                    : "opacity-60 hover:opacity-100",
                )}
              >
                <Picture
                  image={{ ...image, alt: "" }}
                  sizes={THUMB_SIZES}
                  className="absolute inset-0 h-full w-full object-cover"
                />
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      {zoomed ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${fragrance.name}, larger view`}
          className="bg-paper/95 fixed inset-0 z-50 flex items-center justify-center p-6 backdrop-blur-sm"
          onClick={() => setZoomed(false)}
        >
          <button
            type="button"
            aria-label="Close"
            onClick={() => setZoomed(false)}
            className="text-forest hover:bg-forest/8 absolute top-6 right-6 inline-flex h-11 w-11 items-center justify-center"
          >
            <X size={20} strokeWidth={1.5} aria-hidden="true" />
          </button>
          <Picture
            image={active}
            sizes="100vw"
            priority
            className="max-h-[calc(100svh-3rem)] max-w-full object-contain"
          />
        </div>
      ) : null}
    </div>
  );
}
