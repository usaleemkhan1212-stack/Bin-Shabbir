import { ButtonLink } from "~/components/ui/Button";
import { Reveal } from "~/components/ui/Reveal";
import { BRAND_ASSETS } from "~/data/fragrance-assets";
import { STORY } from "~/data/brand";

/**
 * The heritage section.
 *
 * A full-bleed split: the emerald silk from the brand's own logo sheet on one
 * side, carrying the father's line, and the story on ivory on the other.
 */
export function HeritageStory() {
  return (
    <section className="grid lg:grid-cols-2" aria-labelledby="heritage-heading">
      <figure className="relative min-h-[28rem] overflow-hidden lg:min-h-[44rem]">
        <img
          src={BRAND_ASSETS.silk.src}
          alt={BRAND_ASSETS.silk.alt}
          width={BRAND_ASSETS.silk.width}
          height={BRAND_ASSETS.silk.height}
          loading="lazy"
          decoding="async"
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div aria-hidden="true" className="absolute inset-0 bg-[rgb(8_24_18/0.45)]" />

        <figcaption className="absolute inset-0 flex flex-col items-center justify-center p-10 text-center sm:p-16">
          <blockquote className="type-display-lg text-champagne max-w-md text-[clamp(1.5rem,2.6vw,2.25rem)] leading-snug">
            “{STORY.quote.text}”
          </blockquote>
          <span aria-hidden="true" className="bg-champagne/50 mt-8 block h-px w-12" />
          <p className="type-eyebrow text-champagne/80 mt-6">{STORY.quote.attribution}</p>
        </figcaption>
      </figure>

      <div className="bg-paper flex items-center">
        <Reveal className="gutter w-full py-20 sm:py-28 lg:px-20 xl:px-28">
          <p className="type-eyebrow text-gold-ink">Our story</p>

          <h2 id="heritage-heading" className="type-title text-ink mt-6">
            {STORY.headline}
            <span className="text-ink-soft mt-1 block">{STORY.subhead}</span>
          </h2>

          <p className="type-lede text-ink mt-8 max-w-lg">{STORY.standfirst}</p>

          <div className="prose-editorial mt-6 flex flex-col gap-5">
            <p>{STORY.chapters[0].body[0]}</p>
            <p>{STORY.chapters[1].body[1]}</p>
          </div>

          <ButtonLink to="/pages/our-story" variant="outline" size="lg" className="mt-10">
            Discover our story
          </ButtonLink>
        </Reveal>
      </div>
    </section>
  );
}
