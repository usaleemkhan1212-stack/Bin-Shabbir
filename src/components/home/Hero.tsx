import { Logomark } from "~/components/chrome/Logo";
import { ButtonLink } from "~/components/ui/Button";
import { BRAND, HERO } from "~/data/brand";

/**
 * The opening statement, directly under the banners.
 *
 * The banners do the showing; this does the saying. One centred column, the
 * calligraphy medallion as a seal, and a great deal of space around it.
 */
export function Hero() {
  return (
    <section className="pt-[clamp(4.5rem,9vw,8rem)] pb-[clamp(1rem,3vw,2.5rem)]" aria-labelledby="hero-heading">
      <div className="shell flex flex-col items-center text-center">
        <Logomark className="h-14 opacity-90 sm:h-16" />

        <p className="type-eyebrow text-gold-ink mt-8">{BRAND.tagline}</p>

        <h1 id="hero-heading" className="type-display-xl text-ink mt-6 max-w-3xl">
          {HERO.headline}
        </h1>

        <p className="type-lede mt-6 max-w-xl">{HERO.subheadline}</p>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <ButtonLink to={HERO.primaryCta.to} size="lg">
            {HERO.primaryCta.label}
          </ButtonLink>
          <ButtonLink to={HERO.secondaryCta.to} variant="outline" size="lg">
            {HERO.secondaryCta.label}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
