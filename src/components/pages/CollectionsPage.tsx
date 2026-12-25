import { ArrowRight } from "lucide-react";
import { Link } from "~/components/ui/Link";

import { FragranceImage } from "~/components/editorial/FragranceVisual";
import { COLLECTIONS, fragrancesInCollection } from "~/data/fragrances";



export function CollectionsPage() {
  return (
    <main id="main-content" tabIndex={-1}>
      <header className="bg-linen py-16 sm:py-24">
        <div className="shell">
          <p className="type-eyebrow text-ink-faint">The collections</p>
          <h1 className="type-display-xl text-forest mt-5">Three collections. Pick yours.</h1>
          <p className="type-lede mt-6 max-w-xl">
            Three for her, three for him, three for anyone. Each collection has its own character,
            and none of them play it safe.
          </p>
        </div>
      </header>

      <div className="shell py-16 sm:py-20">
        <ul className="flex flex-col gap-20">
          {COLLECTIONS.map((collection, index) => {
            const fragrances = fragrancesInCollection(collection.id);

            return (
              <li key={collection.id}>
                <div
                  className={`grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:gap-14 ${
                    index % 2 === 1 ? "lg:[&>*:first-child]:order-2" : ""
                  }`}
                >
                  <div>
                    <p className="type-eyebrow text-ink-faint">{collection.label}</p>
                    <h2 className="type-display-lg text-forest mt-4">{collection.headline}</h2>
                    <p className="prose-editorial mt-5">{collection.lede}</p>
                    <Link
                      to={`/collections/${collection.handle}`}
                      className="text-forest group mt-7 inline-flex items-center gap-2 text-[12px] tracking-[0.14em] uppercase"
                    >
                      Browse {collection.navLabel}
                      <ArrowRight
                        size={14}
                        strokeWidth={1.5}
                        aria-hidden="true"
                        className="transition-transform duration-300 motion-safe:group-hover:translate-x-1"
                      />
                    </Link>
                  </div>

                  <ul className="grid grid-cols-3 gap-4">
                    {fragrances.map((fragrance) => (
                      <li key={fragrance.handle}>
                        <Link to={`/products/${fragrance.handle}`} className="group block">
                          <FragranceImage
                            fragrance={fragrance}
                            slot="primary"
                            sizes="(min-width: 1024px) 17vw, 29vw"
                            shape="portrait"
                            className="transition-transform duration-[700ms] motion-safe:group-hover:-translate-y-1.5"
                          />
                          <p className="type-display-lg text-forest mt-3 text-[1.1rem]">
                            {fragrance.name}
                          </p>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </main>
  );
}
