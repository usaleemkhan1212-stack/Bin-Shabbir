import { ArrowRight } from "lucide-react";
import { Link } from "~/components/ui/Link";

import { Logomark } from "~/components/chrome/Logo";
import { ButtonLink } from "~/components/ui/Button";
import { Reveal } from "~/components/ui/Reveal";
import { BRAND, IDENTITY, STORY } from "~/data/brand";
import { BRAND_ASSETS } from "~/data/fragrance-assets";
import { FRAGRANCES } from "~/data/fragrances";



export function OurStoryPage() {
  return (
    <main id="main-content" tabIndex={-1}>
      {/* Opening: the four-beat line the story turns on, set as a sequence. */}
      <header className="bg-linen py-20 sm:py-28">
        <div className="shell">
          <p className="type-eyebrow text-gold-ink">Our story</p>

          <h1 className="type-hero text-forest mt-8 max-w-4xl">
            A father.
            <span className="block">A son.</span>
            <span className="text-gold-ink block">A name.</span>
            <span className="block">A promise.</span>
          </h1>

          <p className="type-lede mt-10 max-w-lg">{STORY.standfirst}</p>
        </div>
      </header>

      <article>
        {STORY.chapters.map((chapter, index) => (
          <section
            key={chapter.id}
            className={index % 2 === 1 ? "bg-paper py-16 sm:py-24" : "py-16 sm:py-24"}
            aria-labelledby={`chapter-${chapter.id}`}
          >
            <div className="shell">
              <Reveal>
                <div className="grid gap-8 lg:grid-cols-[0.42fr_1fr] lg:gap-16">
                  <div>
                    <p className="type-eyebrow text-ink-faint">{chapter.eyebrow}</p>
                    <h2
                      id={`chapter-${chapter.id}`}
                      className="type-display-lg text-forest mt-4 lg:sticky lg:top-28"
                    >
                      {chapter.heading}
                    </h2>
                  </div>

                  <div className="prose-editorial flex max-w-xl flex-col gap-6 text-lg">
                    {chapter.body.map((paragraph) => (
                      <p key={paragraph.slice(0, 32)}>{paragraph}</p>
                    ))}
                  </div>
                </div>
              </Reveal>
            </div>
          </section>
        ))}
      </article>

      {/* The one photograph the brand has supplied, carrying the quote. */}
      <section className="relative" aria-label="The promise">
        <img
          src={BRAND_ASSETS.silk.src}
          alt={BRAND_ASSETS.silk.alt}
          width={BRAND_ASSETS.silk.width}
          height={BRAND_ASSETS.silk.height}
          loading="lazy"
          decoding="async"
          sizes="100vw"
          className="h-[60vh] min-h-96 w-full object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(to_top,rgb(9_31_24/0.9),rgb(9_31_24/0.35))]"
        />
        <div className="absolute inset-0 flex items-center">
          <div className="shell">
            <Logomark className="h-14 opacity-70" />
            <blockquote className="type-tagline text-champagne mt-8 max-w-2xl text-2xl leading-snug sm:text-4xl">
              “{STORY.quote.text}”
            </blockquote>
            <p className="type-eyebrow text-champagne/70 mt-6">{STORY.quote.attribution}</p>
          </div>
        </div>
      </section>

      {/* Identity notes from section 01 of the master document. */}
      <section className="py-16 sm:py-24" aria-labelledby="identity-heading">
        <div className="shell">
          <h2 id="identity-heading" className="type-display-lg text-forest">
            The marks we carry.
          </h2>

          <dl className="mt-12 grid gap-10 sm:grid-cols-3">
            <div>
              <dt className="type-eyebrow text-ink-faint">The logo</dt>
              <dd className="prose-editorial mt-3 text-base">{IDENTITY.logo}</dd>
            </div>
            <div>
              <dt className="type-eyebrow text-ink-faint">The colour</dt>
              <dd className="prose-editorial mt-3 text-base">{IDENTITY.colour}</dd>
            </div>
            <div>
              <dt className="type-eyebrow text-ink-faint">The tagline</dt>
              <dd className="prose-editorial mt-3 text-base">{IDENTITY.tagline}</dd>
            </div>
          </dl>
        </div>
      </section>

      {/* The nine names, as a closing index. */}
      <section className="soft-panel bg-linen py-16 sm:py-24" aria-labelledby="names-heading">
        <div className="shell">
          <p className="type-eyebrow text-ink-faint">The house</p>
          <h2 id="names-heading" className="type-display-lg text-forest mt-4">
            Nine names, nine meanings.
          </h2>

          <ul className="border-border mt-10 border-t">
            {FRAGRANCES.map((fragrance) => (
              <li key={fragrance.handle} className="border-border border-b">
                <Link
                  to={`/products/${fragrance.handle}`}
                  className="group flex flex-wrap items-baseline gap-x-6 gap-y-1 py-5"
                >
                  <span className="type-display-lg text-forest group-hover:text-gold-ink text-[1.6rem] transition-colors">
                    {fragrance.name}
                  </span>
                  <span className="type-tagline text-ink-soft text-base">{fragrance.meaning}</span>
                  <ArrowRight
                    size={15}
                    strokeWidth={1.5}
                    aria-hidden="true"
                    className="text-forest ms-auto transition-transform duration-300 motion-safe:group-hover:translate-x-1"
                  />
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-12 flex flex-wrap gap-3">
            <ButtonLink to="/collections/all" size="lg">
              Explore the collection
              <ArrowRight size={14} strokeWidth={1.5} aria-hidden="true" />
            </ButtonLink>
            <ButtonLink to="/scent-studio" variant="outline" size="lg">
              Find your scent
            </ButtonLink>
          </div>
        </div>
      </section>
    </main>
  );
}
