import { FragranceImage } from "~/components/editorial/FragranceVisual";
import { GENERATED_CARD_IMAGES } from "~/data/card-images.generated";
import type { Fragrance } from "~/data/types";

const MOTION =
  "transition-transform duration-[1200ms] ease-[var(--ease-editorial)] motion-safe:group-hover:scale-[1.04]";

/**
 * A fragrance's bottle among its notes, from `Products/Products with notes/`,
 * in a 4:5 frame that zooms gently when its `group` parent is hovered. For a
 * fragrance without one, the packshot stands in.
 */
export function NotesImage({
  fragrance,
  sizes,
}: {
  fragrance: Fragrance;
  sizes: string;
}) {
  const card = GENERATED_CARD_IMAGES.find(
    (image) => image.handle === fragrance.handle,
  );

  if (!card) {
    return (
      <FragranceImage
        fragrance={fragrance}
        slot="primary"
        sizes={sizes}
        shape="portrait"
        className={MOTION}
      />
    );
  }

  return (
    <div className="bg-linen overflow-hidden">
      <picture>
        <source type="image/avif" srcSet={card.avif} sizes={sizes} />
        <source type="image/webp" srcSet={card.webp} sizes={sizes} />
        <img
          src={card.src}
          srcSet={card.srcset}
          sizes={sizes}
          alt={`${fragrance.name} bottle among its notes`}
          width={card.width}
          height={card.height}
          loading="lazy"
          decoding="async"
          className={`block aspect-[4/5] h-auto w-full object-cover ${MOTION}`}
        />
      </picture>
    </div>
  );
}
