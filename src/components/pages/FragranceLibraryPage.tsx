"use client";

import { ChevronDown, X } from "lucide-react";
import { useMemo, useState } from "react";
import { useSearchParamsState as useSearchParams } from "~/hooks/use-search-params-state";

import { FragranceCard } from "~/components/catalog/FragranceCard";
import { COLLECTIONS } from "~/data/fragrances";
import { ALL_NOTES } from "~/data/notes";
import type { CollectionId, Mood, ScentFamily } from "~/data/types";
import type { CatalogEntry } from "~/lib/catalog";
import type { StorefrontMode } from "~/lib/mode";
import { cx } from "~/lib/cx";




const MOODS: { id: Mood; label: string }[] = [
  { id: "fresh", label: "Fresh" },
  { id: "bold", label: "Bold" },
  { id: "romantic", label: "Romantic" },
  { id: "mysterious", label: "Mysterious" },
  { id: "grounded", label: "Grounded" },
  { id: "radiant", label: "Radiant" },
];

const FAMILIES: { id: ScentFamily; label: string }[] = [
  { id: "fresh", label: "Fresh & Bright" },
  { id: "floral", label: "Floral & Romantic" },
  { id: "woody", label: "Woody & Deep" },
  { id: "spicy", label: "Warm & Spicy" },
];

const SORTS = [
  { id: "catalogue", label: "Catalogue order" },
  { id: "name", label: "Name A–Z" },
] as const;

type Filters = {
  collection: string | null;
  mood: string | null;
  family: string | null;
  note: string | null;
  sort: string;
};

function applyFilters(entries: CatalogEntry[], filters: Filters): CatalogEntry[] {
  const filtered = entries.filter(({ fragrance }) => {
    if (filters.collection && fragrance.collection !== (filters.collection as CollectionId)) {
      return false;
    }
    if (filters.mood && !fragrance.moods.includes(filters.mood as Mood)) return false;
    if (filters.family && !fragrance.families.includes(filters.family as ScentFamily)) return false;
    if (filters.note && !fragrance.notes.some((note) => note.id === filters.note)) return false;
    return true;
  });

  if (filters.sort === "name") {
    return [...filtered].sort((a, b) => a.fragrance.name.localeCompare(b.fragrance.name));
  }
  return filtered;
}

export function FragranceLibraryPage({ entries, mode }: { entries: CatalogEntry[]; mode: StorefrontMode }) {
  const [params, setParams] = useSearchParams();
  // Phones: filters fold away so the fragrances come first.
  const [filtersOpen, setFiltersOpen] = useState(false);

  const filters: Filters = {
    collection: params.get("collection"),
    mood: params.get("mood"),
    family: params.get("family"),
    note: params.get("note"),
    sort: params.get("sort") ?? "catalogue",
  };

  const shown = useMemo(() => applyFilters(entries, filters), [entries, params.toString()]);

  function setFilter(key: keyof Filters, value: string | null) {
    const next = new URLSearchParams(params);
    if (value === null || next.get(key) === value) next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true, preventScrollReset: true });
  }

  const activeCount = [filters.collection, filters.mood, filters.family, filters.note].filter(
    Boolean,
  ).length;

  return (
    <main id="main-content" tabIndex={-1}>
      <header className="bg-linen py-16 sm:py-20">
        <div className="shell">
          <p className="type-eyebrow text-ink-faint">The library</p>
          <h1 className="type-display-xl text-forest mt-5">All nine. Every note.</h1>
          <p className="type-lede mt-6 max-w-xl">
            Filter by collection, mood, scent family or a single ingredient, and go straight to the
            one that's yours.
          </p>
        </div>
      </header>

      <div className="shell py-12 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-[16rem_1fr] lg:gap-14">
          {/* Filter rail: folded behind a button on phones, always open on desktop. */}
          <div>
            <button
              type="button"
              aria-expanded={filtersOpen}
              aria-controls="library-filters"
              onClick={() => setFiltersOpen((open) => !open)}
              className="border-border text-forest flex w-full items-center justify-between border-b pb-3 text-[12px] tracking-[0.14em] uppercase lg:hidden"
            >
              Filters{activeCount > 0 ? ` (${activeCount})` : ""}
              <ChevronDown
                size={15}
                strokeWidth={1.5}
                aria-hidden="true"
                className={cx("transition-transform", filtersOpen && "rotate-180")}
              />
            </button>

            <div id="library-filters" className={cx(filtersOpen ? "block" : "hidden", "mt-6 lg:mt-0 lg:block")}>
              <div className="flex flex-col gap-8">
                <FilterGroup
                  title="Collection"
                  options={COLLECTIONS.map((collection) => ({
                    id: collection.id,
                    label: collection.navLabel,
                  }))}
                  active={filters.collection}
                  onSelect={(value) => setFilter("collection", value)}
                />
                <FilterGroup
                  title="Mood"
                  options={MOODS}
                  active={filters.mood}
                  onSelect={(value) => setFilter("mood", value)}
                />
                <FilterGroup
                  title="Scent family"
                  options={FAMILIES}
                  active={filters.family}
                  onSelect={(value) => setFilter("family", value)}
                />
                <FilterGroup
                  title="Note"
                  options={ALL_NOTES.map((note) => ({ id: note.id, label: note.name }))}
                  active={filters.note}
                  onSelect={(value) => setFilter("note", value)}
                />
              </div>
            </div>
          </div>

          <div className="min-w-0">
            <div className="border-border flex flex-wrap items-center justify-between gap-4 border-b pb-5">
              <p aria-live="polite" className="text-ink-soft text-sm">
                {shown.length === entries.length
                  ? `All ${entries.length} fragrances`
                  : `${shown.length} of ${entries.length} fragrances`}
              </p>

              <div className="flex items-center gap-4">
                {activeCount > 0 ? (
                  <button
                    type="button"
                    onClick={() => setParams(new URLSearchParams(), { replace: true, preventScrollReset: true })}
                    className="text-ink-soft hover:text-forest inline-flex items-center gap-1.5 text-[11px] tracking-[0.12em] uppercase transition-colors"
                  >
                    Clear filters
                    <X size={13} strokeWidth={1.5} aria-hidden="true" />
                  </button>
                ) : null}

                <label className="text-ink-soft flex items-center gap-2 text-[11px] tracking-[0.12em] uppercase">
                  Sort
                  <select
                    value={filters.sort}
                    onChange={(event) => setFilter("sort", event.currentTarget.value)}
                    className="border-border text-ink rounded-none border-b bg-transparent py-1 text-xs tracking-normal normal-case focus:outline-none"
                  >
                    {SORTS.map((option) => (
                      <option key={option.id} value={option.id}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>

            {shown.length > 0 ? (
              <ul className="mt-12 grid grid-cols-2 gap-x-4 gap-y-14 sm:gap-x-6 xl:grid-cols-3">
                {shown.map((entry, index) => (
                  <li key={entry.fragrance.handle}>
                    <FragranceCard entry={entry} mode={mode} priority={index < 3} />
                  </li>
                ))}
              </ul>
            ) : (
              <div className="py-20 text-center">
                <p className="type-display-lg text-forest">Nothing matches all of that.</p>
                <p className="prose-editorial mx-auto mt-4">
                  Nine fragrances is a small house. Loosen one filter: most mixes of mood and note
                  only live in one or two of them.
                </p>
                <button
                  type="button"
                  onClick={() => setParams(new URLSearchParams(), { replace: true })}
                  className="border-forest text-forest hover:bg-forest hover:text-paper rounded-button mt-8 inline-flex h-11 items-center px-6 text-[12px] tracking-[0.14em] uppercase transition-colors"
                >
                  Clear filters
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

function FilterGroup({
  title,
  options,
  active,
  onSelect,
}: {
  title: string;
  options: { id: string; label: string }[];
  active: string | null;
  onSelect: (value: string | null) => void;
}) {
  return (
    <fieldset>
      <legend className="type-eyebrow text-ink-faint mb-3">{title}</legend>
      <ul className="flex flex-wrap gap-1.5 lg:flex-col lg:gap-1">
        {options.map((option) => {
          const isActive = active === option.id;
          return (
            <li key={option.id}>
              <button
                type="button"
                aria-pressed={isActive}
                onClick={() => onSelect(option.id)}
                className={cx(
                  " border px-3 py-1.5 text-xs transition-colors lg:border-0 lg:px-0 lg:py-1 lg:text-left",
                  isActive
                    ? "border-forest bg-forest text-paper lg:bg-transparent lg:text-forest lg:underline lg:underline-offset-4"
                    : "border-border text-ink-soft hover:border-forest hover:text-forest",
                )}
              >
                {option.label}
              </button>
            </li>
          );
        })}
      </ul>
    </fieldset>
  );
}
