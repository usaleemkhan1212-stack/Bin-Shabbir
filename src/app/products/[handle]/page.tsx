import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { NotesImage } from "~/components/catalog/NotesImage";
import { ProductGallery } from "~/components/commerce/ProductGallery";
import { ProductPurchase } from "~/components/commerce/ProductPurchase";
import { ScentJourney } from "~/components/editorial/ScentJourney";
import { Link } from "~/components/ui/Link";
import { BRAND } from "~/data/brand";
import { FRAGRANCES, getCollectionById, relatedFragrances } from "~/data/fragrances";
import { loadFragrance } from "~/lib/catalog";
import { formatPrice } from "~/lib/money";

type Props = { params: Promise<{ handle: string }> };

export function generateStaticParams() {
  return FRAGRANCES.map((fragrance) => ({ handle: fragrance.handle }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const entry = loadFragrance((await params).handle);
  if (!entry) return { title: BRAND.name };
  const { fragrance } = entry;
  return {
    title: `${fragrance.name} — ${fragrance.meaning}`,
    description: `${fragrance.tagline} ${fragrance.story.slice(0, 150)}…`,
    openGraph: {
      title: `${fragrance.name} · ${BRAND.name}`,
      description: fragrance.tagline,
      images: [`/card-images/${fragrance.handle}/card-1080.jpg`],
    },
  };
}

function Breadcrumbs({
  collectionHandle,
  collectionLabel,
  name,
}: {
  collectionHandle: string;
  collectionLabel: string;
  name: string;
}) {
  return (
    <nav aria-label="Breadcrumb" className="type-eyebrow text-ink-faint">
      <ol className="flex flex-wrap items-center gap-2">
        <li>
          <Link to="/collections/all" className="hover:text-forest transition-colors">
            Fragrances
          </Link>
        </li>
        <li aria-hidden="true">/</li>
        <li>
          <Link to={`/collections/${collectionHandle}`} className="hover:text-forest transition-colors">
            {collectionLabel}
          </Link>
        </li>
        <li aria-hidden="true">/</li>
        <li aria-current="page" className="text-ink-soft">
          {name}
        </li>
      </ol>
    </nav>
  );
}

export default async function ProductPage({ params }: Props) {
  const entry = loadFragrance((await params).handle);
  if (!entry) notFound();

  const { fragrance } = entry;
  const collection = getCollectionById(fragrance.collection);
  const related = relatedFragrances(fragrance, 3);
  const price = entry.commerce?.minPrice;

  return (
    <main id="main-content" tabIndex={-1}>
      <div className="shell pt-6 pb-16 sm:pb-20">
        <Breadcrumbs
          collectionHandle={collection.handle}
          collectionLabel={collection.label}
          name={fragrance.name}
        />

        <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:gap-16">
          {/* The gallery is capped at 34rem so the 1080px masters stay sharp. */}
          <div className="lg:sticky lg:top-28 lg:self-start">
            <div className="mx-auto w-full max-w-[34rem]">
              <ProductGallery fragrance={fragrance} images={[]} />
            </div>
          </div>

          <div>
            <p className="type-eyebrow text-ink-faint">{collection.label}</p>

            <h1 className="type-display-xl text-forest mt-3">{fragrance.name}</h1>
            <p className="type-tagline mt-2 text-xl" style={{ color: fragrance.palette.accent }}>
              {fragrance.meaning}
            </p>

            <p className="type-tagline text-ink mt-7 text-2xl leading-snug sm:text-3xl">
              “{fragrance.tagline}”
            </p>

            <p className="prose-editorial mt-6">{fragrance.story}</p>

            <dl className="border-border text-ink-soft mt-8 grid gap-3 border-t pt-6 text-sm sm:grid-cols-2">
              <div>
                <dt className="type-eyebrow text-ink-faint">Impression of</dt>
                <dd className="mt-1">{fragrance.impressionOf}</dd>
              </div>
              <div>
                <dt className="type-eyebrow text-ink-faint">Worn by</dt>
                <dd className="mt-1">{collection.navLabel}</dd>
              </div>
            </dl>

            <ProductPurchase entry={entry} />
          </div>
        </div>
      </div>

      <ScentJourney fragrance={fragrance} />

      <section className="py-20 sm:py-24" aria-labelledby="related-heading">
        <div className="shell">
          <h2 id="related-heading" className="type-display-lg text-forest">
            Others in the house
          </h2>
          <p className="type-lede mt-3">Chosen for the notes they share with {fragrance.name}.</p>

          <ul className="mt-10 grid grid-cols-2 gap-x-5 gap-y-9 sm:grid-cols-3">
            {related.map((other) => (
              <li key={other.handle}>
                <Link to={`/products/${other.handle}`} className="group block">
                  <NotesImage fragrance={other} sizes="(min-width: 640px) 30vw, 46vw" />
                  <h3 className="type-display-lg text-forest mt-4 text-[1.35rem]">{other.name}</h3>
                  <p className="text-ink-faint mt-0.5 text-xs">{other.meaning}</p>
                  <p className="type-tagline text-ink mt-2 text-sm leading-snug">{other.tagline}</p>
                  {price ? <p className="text-ink mt-2 text-sm tabular-nums">{formatPrice(price)}</p> : null}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}
