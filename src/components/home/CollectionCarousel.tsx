import { Link } from "~/components/ui/Link";

import { FragranceImage } from "~/components/editorial/FragranceVisual";
import { SectionHeading } from "~/components/ui/SectionHeading";
import { GENERATED_COLLECTION_IMAGES } from "~/data/collection-images.generated";
import { COLLECTIONS, fragrancesInCollection } from "~/data/fragrances";
import type { Collection } from "~/data/types";

/** What each collection photograph shows, for screen readers. */
const COLLECTION_ALT: Record<string, string> = {
  "for-her": "Almas, Dilkash and Zulaikha standing among wildflowers, ferns and moss.",
  "for-him": "Fateh, Karwan and Kohsar on white stone among orange and yellow flowers under a blue sky.",
  unisex: "Laila Majnu, Naqsh and Zarkash on a mossy log in a misty forest.",
};

/** The supplied collection photograph, when there is one. */
function CollectionPhoto({ collection }: { collection: Collection }) {
  const image = GENERATED_COLLECTION_IMAGES.find((entry) => entry.handle === collection.handle);
  if (!image) return <CollectionTrio collection={collection} />;

  return (
    <div className="bg-linen relative aspect-[4/5] overflow-hidden">
      <picture>
        <source type="image/avif" srcSet={image.avif} sizes="(min-width: 768px) 32vw, 92vw" />
        <source type="image/webp" srcSet={image.webp} sizes="(min-width: 768px) 32vw, 92vw" />
        <img
          src={image.src}
          srcSet={image.srcset}
          sizes="(min-width: 768px) 32vw, 92vw"
          alt={COLLECTION_ALT[collection.handle] ?? collection.headline}
          width={image.width}
          height={image.height}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover object-[50%_60%] transition-transform duration-[1400ms] ease-[var(--ease-editorial)] motion-safe:group-hover:scale-[1.04]"
        />
      </picture>
    </div>
  );
}

/**
 * The fallback tile: the collection's three packshots side by side.
 *
 * Used only when `Collection Images/` has no photograph for a collection. The
 * packshots are square with the bottle in the middle third, so a narrow column
 * of each shows the bottle whole and drops only empty white.
 */
function CollectionTrio({ collection }: { collection: Collection }) {
  const fragrances = fragrancesInCollection(collection.id);

  return (
    <div className="bg-cloud relative grid aspect-square grid-cols-3 overflow-hidden">
      {fragrances.map((fragrance) => (
        <div key={fragrance.handle} className="relative overflow-hidden">
          <div className="absolute inset-y-0 left-1/2 w-[300%] -translate-x-1/2 transition-transform duration-[1200ms] ease-[var(--ease-editorial)] motion-safe:group-hover:scale-[1.04]">
            <FragranceImage
              fragrance={fragrance}
              slot="primary"
              shape="square"
              sizes="(min-width: 1024px) 30vw, 90vw"
              className="h-full bg-transparent"
            />
          </div>
        </div>
      ))}
    </div>
  );
}

function CollectionTile({ collection }: { collection: Collection }) {
  return (
    <li>
      <Link to={`/collections/${collection.handle}`} className="group block">
        <CollectionPhoto collection={collection} />

        <div className="pt-7 text-center">
          <h3 className="type-title text-ink text-[1.125rem]">{collection.navLabel}</h3>
          <p className="text-ink-soft mt-2 text-sm">{collection.headline}</p>
          <span className="link-line text-ink mt-6">Shop {collection.navLabel}</span>
        </div>
      </Link>
    </li>
  );
}

export function CollectionCarousel() {
  return (
    <section className="band-tight" aria-labelledby="collections-heading">
      <div className="shell">
        <SectionHeading
          id="collections-heading"
          eyebrow="The collections"
          title="Pick a side."
          lede="For her, for him, or for anyone with taste. Every name comes from our language, and every one means something."
          align="center"
        />

        <ul className="mt-14 grid gap-12 sm:mt-16 md:grid-cols-3 md:gap-6 lg:gap-10">
          {COLLECTIONS.map((collection) => (
            <CollectionTile key={collection.id} collection={collection} />
          ))}
        </ul>
      </div>
    </section>
  );
}
