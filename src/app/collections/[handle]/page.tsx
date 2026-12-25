import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";

import { FragranceCard } from "~/components/catalog/FragranceCard";
import { TextLink } from "~/components/ui/Button";
import { Link } from "~/components/ui/Link";
import { COLLECTIONS, getCollection } from "~/data/fragrances";
import { loadCollection } from "~/lib/catalog";
import { MODE } from "~/lib/mode";

type Props = { params: Promise<{ handle: string }> };

export function generateStaticParams() {
  return [{ handle: "all" }, ...COLLECTIONS.map((collection) => ({ handle: collection.handle }))];
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const collection = getCollection((await params).handle);
  return {
    title: collection ? collection.headline : "All Fragrances",
    description: collection?.lede ?? "Every fragrance in the Bin Shabbir house.",
  };
}

export default async function CollectionPage({ params }: Props) {
  const handle = (await params).handle;
  const result = loadCollection(handle);
  if (!result) notFound();

  const { entries } = result;
  const collection = getCollection(handle) ?? null;
  const headline = collection ? collection.headline : "The complete house";
  const lede = collection
    ? collection.lede
    : "Nine fragrances across three collections, each named in the poetry of our language.";
  const label = collection ? collection.label : "All fragrances";

  return (
    <main id="main-content" tabIndex={-1}>
      <header className="bg-linen py-20 sm:py-28">
        <div className="shell flex flex-col items-center text-center">
          <p className="type-eyebrow text-gold-ink">{label}</p>
          <h1 className="type-display-xl text-ink mt-6 max-w-3xl">{headline}</h1>
          <p className="type-lede mt-6 max-w-xl">{lede}</p>
          <p className="type-eyebrow text-ink-faint mt-8">
            {entries.length} {entries.length === 1 ? "fragrance" : "fragrances"}
          </p>
        </div>
      </header>

      <nav aria-label="Collections" className="border-border border-b">
        <div className="shell flex flex-wrap items-center gap-x-7 gap-y-3 py-5">
          <CollectionTab to="/collections/all" active={handle === "all"}>
            All nine
          </CollectionTab>
          {COLLECTIONS.map((option) => (
            <CollectionTab key={option.handle} to={`/collections/${option.handle}`} active={handle === option.handle}>
              {option.navLabel}
            </CollectionTab>
          ))}
          <span className="ms-auto">
            <TextLink to="/fragrance-library">Filter by note</TextLink>
          </span>
        </div>
      </nav>

      <div className="shell py-16 sm:py-20">
        <ul className="grid grid-cols-2 gap-x-4 gap-y-14 sm:gap-x-6 lg:grid-cols-3 lg:gap-x-10 lg:gap-y-20">
          {entries.map((entry, index) => (
            <li key={entry.fragrance.handle}>
              <FragranceCard entry={entry} mode={MODE} priority={index < 3} />
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}

function CollectionTab({ to, active, children }: { to: string; active: boolean; children: ReactNode }) {
  return (
    <Link
      to={to}
      aria-current={active ? "page" : undefined}
      className={
        active
          ? "text-ink border-ink border-b pb-1 text-[11px] font-medium tracking-[0.22em] uppercase"
          : "text-ink-faint hover:text-ink border-b border-transparent pb-1 text-[11px] font-medium tracking-[0.22em] uppercase transition-colors"
      }
    >
      {children}
    </Link>
  );
}
