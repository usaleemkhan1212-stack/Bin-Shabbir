"use client";

import { useState } from "react";

import { FragranceCard } from "~/components/catalog/FragranceCard";
import { TextLink } from "~/components/ui/Button";
import { SectionHeading } from "~/components/ui/SectionHeading";
import type { ScentFamily } from "~/data/types";
import type { CatalogEntry } from "~/lib/catalog";
import { cx } from "~/lib/cx";
import type { StorefrontMode } from "~/lib/mode";

const FAMILIES: { id: ScentFamily; label: string; hint: string }[] = [
  { id: "fresh", label: "Fresh", hint: "Citrus, green tea, cool water" },
  { id: "floral", label: "Floral", hint: "Rose, jasmine, peony, iris" },
  { id: "woody", label: "Woody", hint: "Oud, sandalwood, vetiver, leather" },
  { id: "spicy", label: "Warm & Spicy", hint: "Saffron, amber, incense, honey" },
];

/**
 * All nine, as a gallery: three by three on wide screens, filterable by scent
 * family. Families come from the note structure in the master document, so a
 * fragrance appears under a family only when its notes belong there.
 */
export function ScentExplorer({
  entries,
  mode,
}: {
  entries: CatalogEntry[];
  mode: StorefrontMode;
}) {
  const [family, setFamily] = useState<ScentFamily | null>(null);
  const shown = family
    ? entries.filter((entry) => entry.fragrance.families.includes(family))
    : entries;

  const filters: { id: ScentFamily | null; label: string; title?: string }[] = [
    { id: null, label: "All" },
    ...FAMILIES.map((option) => ({ id: option.id, label: option.label, title: option.hint })),
  ];

  return (
    <section className="band-tight" aria-labelledby="explorer-heading">
      <div className="shell">
        <SectionHeading
          id="explorer-heading"
          eyebrow="The fragrances"
          title="Nine fragrances. No filler."
          lede="Each one is named for what it does to a room. None of them were made to blend in."
          align="center"
        />

        <div
          role="group"
          aria-label="Filter by scent family"
          className="mt-12 flex flex-wrap items-center justify-center gap-x-8 gap-y-3"
        >
          {filters.map((option) => {
            const isActive = family === option.id;
            return (
              <button
                key={option.label}
                type="button"
                aria-pressed={isActive}
                title={option.title}
                onClick={() => setFamily(option.id === family ? null : option.id)}
                className={cx(
                  "relative py-1.5 text-[11px] font-medium tracking-[0.22em] uppercase transition-colors duration-300",
                  "after:absolute after:inset-x-0 after:bottom-0 after:h-px after:bg-current after:transition-transform after:duration-500",
                  isActive
                    ? "text-ink after:scale-x-100"
                    : "text-ink-faint hover:text-ink after:scale-x-0",
                )}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        <p aria-live="polite" className="sr-only">
          {family ? `${shown.length} of ${entries.length} fragrances shown` : "All fragrances shown"}
        </p>

        <ul className="mt-12 grid grid-cols-2 gap-x-4 gap-y-14 sm:gap-x-6 lg:grid-cols-3 lg:gap-x-10 lg:gap-y-20">
          {shown.map((entry) => (
            <li key={entry.fragrance.handle}>
              <FragranceCard entry={entry} mode={mode} />
            </li>
          ))}
        </ul>

        <div className="mt-16 flex justify-center">
          <TextLink to="/fragrance-library">Every note, every mood</TextLink>
        </div>
      </div>
    </section>
  );
}
