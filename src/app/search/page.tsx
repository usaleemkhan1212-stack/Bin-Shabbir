import type { Metadata } from "next";
import { Search as SearchIcon } from "lucide-react";

import { FragranceCard } from "~/components/catalog/FragranceCard";
import { Link } from "~/components/ui/Link";
import { loadCatalog } from "~/lib/catalog";
import { MODE } from "~/lib/mode";
import { searchCatalog } from "~/lib/search";

type Props = { searchParams: Promise<{ q?: string | string[] }> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const q = (await searchParams).q;
  const term = (Array.isArray(q) ? q[0] : q) ?? "";
  return { title: term ? `“${term}”` : "Search", robots: { index: false } };
}

function Suggestion({ term }: { term: string }) {
  return (
    <Link
      to={`/search?q=${encodeURIComponent(term)}`}
      className="text-forest hover:text-gold-ink underline underline-offset-4 transition-colors"
    >
      {term}
    </Link>
  );
}

export default async function SearchPage({ searchParams }: Props) {
  const q = (await searchParams).q;
  const term = ((Array.isArray(q) ? q[0] : q) ?? "").slice(0, 80);
  const results = searchCatalog(loadCatalog(), term);

  return (
    <main id="main-content" tabIndex={-1} className="flex-1">
      <header className="bg-linen py-14 sm:py-20">
        <div className="shell">
          <p className="type-eyebrow text-ink-faint">Search</p>
          <h1 className="type-display-xl text-forest mt-5">Find it by name, note or feeling.</h1>

          <form method="get" action="/search" className="mt-9 max-w-xl" role="search">
            <div className="border-forest/25 focus-within:border-forest flex items-center border-b transition-colors">
              <SearchIcon size={18} strokeWidth={1.5} aria-hidden="true" className="text-ink-faint" />
              <label htmlFor="search-q" className="sr-only">
                Search fragrances
              </label>
              <input
                id="search-q"
                name="q"
                type="search"
                defaultValue={term}
                autoComplete="off"
                placeholder="oud, radiant, Fateh, saffron…"
                className="text-ink placeholder:text-ink-faint w-full bg-transparent px-3 py-3 text-base outline-none"
              />
              <button
                type="submit"
                className="text-forest hover:text-gold-ink shrink-0 py-3 ps-3 text-[11px] tracking-[0.16em] uppercase transition-colors"
              >
                Search
              </button>
            </div>
          </form>
        </div>
      </header>

      <div className="shell py-14 sm:py-20">
        {!term ? (
          <p className="prose-editorial">
            Nine fragrances, thirty-odd notes. Search a name, a meaning, a note like <Suggestion term="oud" />,{" "}
            <Suggestion term="saffron" /> or <Suggestion term="rose" />, or a collection.
          </p>
        ) : results.length === 0 ? (
          <div>
            <p className="type-display-lg text-forest">Nothing in the house matches “{term}”.</p>
            <p className="prose-editorial mt-4">
              Try a note — <Suggestion term="oud" />, <Suggestion term="musk" />, <Suggestion term="citrus" /> — or
              browse the{" "}
              <Link to="/fragrance-library" className="text-forest underline underline-offset-4">
                full library
              </Link>
              .
            </p>
          </div>
        ) : (
          <>
            <p aria-live="polite" className="text-ink-soft text-sm">
              {results.length} {results.length === 1 ? "result" : "results"} for “{term}”
            </p>
            <ul className="mt-12 grid grid-cols-1 gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
              {results.map(({ entry, matchedOn }) => (
                <li key={entry.fragrance.handle}>
                  <FragranceCard entry={entry} mode={MODE} />
                  <p className="type-eyebrow text-ink-faint mt-3">Matched on {matchedOn[0]}</p>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </main>
  );
}
