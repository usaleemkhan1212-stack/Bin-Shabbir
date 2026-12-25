"use client";

import { useState } from "react";
import { Link } from "~/components/ui/Link";

import { ButtonLink } from "~/components/ui/Button";
import { SectionHeading } from "~/components/ui/SectionHeading";
import { FRAGRANCES } from "~/data/fragrances";
import { GENERATED_MOOD_IMAGES } from "~/data/mood-images.generated";
import type { Fragrance, Mood } from "~/data/types";
import { cx } from "~/lib/cx";

/**
 * Six moods, each shown as its own photograph from `Find your scent/` (or,
 * without one, a drawn mark). Choosing
 * one shows the fragrances that actually carry that mood in the catalogue and
 * opens the door to the Scent Studio, carrying the choice with it.
 */

type MoodCard = {
  id: Mood;
  label: string;
  line: string;
  /** Pale field for the card, and the accent that draws its mark. */
  tint: string;
  accent: string;
  ink: string;
};

const MOOD_CARDS: MoodCard[] = [
  {
    id: "fresh",
    label: "Fresh",
    line: "Cool air, clean light",
    tint: "#E2EFEA",
    accent: "#6E9A8E",
    ink: "#2F4F47",
  },
  {
    id: "bold",
    label: "Bold",
    line: "Certain before you speak",
    tint: "#EBEFD4",
    accent: "#8E9B46",
    ink: "#4B5423",
  },
  {
    id: "romantic",
    label: "Romantic",
    line: "Close, warm, meant",
    tint: "#F5E2E5",
    accent: "#A96B74",
    ink: "#5E3038",
  },
  {
    id: "mysterious",
    label: "Mysterious",
    line: "Read slowly, never fully",
    tint: "#ECE4D7",
    accent: "#8E7350",
    ink: "#4E3D24",
  },
  {
    id: "grounded",
    label: "Grounded",
    line: "Still, and sure of it",
    tint: "#E8E7D8",
    accent: "#7C8169",
    ink: "#414634",
  },
  {
    id: "radiant",
    label: "Radiant",
    line: "Lit from the inside",
    tint: "#F9EBCE",
    accent: "#C79A3E",
    ink: "#6B501B",
  },
];

/** A small drawn mark per mood, from the shared vocabulary. */
function MoodMark({ card }: { card: MoodCard }) {
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true" className="h-full w-full">
      {card.id === "fresh" ? (
        <g stroke={card.accent} fill="none" strokeWidth="1">
          {[40, 54, 68, 82].map((y, index) => (
            <path
              key={y}
              d={`M22 ${y} C48 ${y - 11} 72 ${y + 9} 98 ${y - 5}`}
              opacity={0.4 + index * 0.14}
            />
          ))}
        </g>
      ) : null}
      {card.id === "bold" ? (
        <g>
          <path
            d="M60 18 L88 102 L32 102 Z"
            fill={card.accent}
            opacity="0.16"
          />
          <path
            d="M60 18 L88 102 L32 102 Z"
            fill="none"
            stroke={card.accent}
            strokeWidth="1.2"
            opacity="0.75"
          />
        </g>
      ) : null}
      {card.id === "romantic" ? (
        <g fill="none" stroke={card.accent} strokeWidth="1.1">
          <ellipse cx="50" cy="60" rx="24" ry="38" opacity="0.8" />
          <ellipse cx="70" cy="60" rx="24" ry="38" opacity="0.5" />
        </g>
      ) : null}
      {card.id === "mysterious" ? (
        <g>
          <circle cx="60" cy="60" r="34" fill={card.accent} opacity="0.14" />
          <path
            d="M60 20 C84 46 84 74 60 100 C36 74 36 46 60 20 Z"
            fill="none"
            stroke={card.accent}
            strokeWidth="1.2"
            opacity="0.7"
          />
        </g>
      ) : null}
      {card.id === "grounded" ? (
        <g stroke={card.accent} strokeWidth="1">
          {[62, 74, 86].map((y, index) => (
            <line
              key={y}
              x1={22 + index * 6}
              y1={y}
              x2={98 - index * 6}
              y2={y}
              opacity={0.8 - index * 0.2}
            />
          ))}
          <path
            d="M60 24 V58"
            stroke={card.accent}
            strokeWidth="1.2"
            opacity="0.6"
          />
        </g>
      ) : null}
      {card.id === "radiant" ? (
        <g stroke={card.accent}>
          {Array.from({ length: 12 }, (_, index) => {
            const angle = (index / 12) * Math.PI * 2;
            // Rounded so server and client render identical coordinates.
            const at = (radius: number, axis: "x" | "y") =>
              Math.round(
                (60 +
                  (axis === "x" ? Math.cos(angle) : Math.sin(angle)) * radius) *
                  100,
              ) / 100;
            return (
              <line
                key={index}
                x1={at(22, "x")}
                y1={at(22, "y")}
                x2={at(46, "x")}
                y2={at(46, "y")}
                strokeWidth={index % 3 === 0 ? 1.3 : 0.6}
                opacity={index % 3 === 0 ? 0.8 : 0.4}
              />
            );
          })}
          <circle cx="60" cy="60" r="16" fill={card.accent} opacity="0.2" />
        </g>
      ) : null}
    </svg>
  );
}

const SIZES = "(min-width: 1280px) 15vw, (min-width: 640px) 31vw, 48vw";

function matchesFor(mood: Mood): Fragrance[] {
  return FRAGRANCES.filter((fragrance) => fragrance.moods.includes(mood));
}

export function FindYourAura() {
  const [selected, setSelected] = useState<Mood | null>(null);
  const card =
    MOOD_CARDS.find((candidate) => candidate.id === selected) ?? null;
  const matches = selected ? matchesFor(selected) : [];

  return (
    <section className="band" aria-labelledby="aura-heading">
      <div className="shell">
        <SectionHeading
          id="aura-heading"
          eyebrow="Find your scent"
          title="Tell us the mood. We'll hand you the bottle."
          lede="Pick a feeling. The fragrances that already live there come up first."
          align="center"
        />

        <div className="mt-14 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-6">
          {MOOD_CARDS.map((mood) => {
            const isSelected = selected === mood.id;
            const isDimmed = selected !== null && !isSelected;
            const photo = GENERATED_MOOD_IMAGES.find(
              (image) => image.handle === mood.id,
            );

            return (
              <button
                key={mood.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelected(isSelected ? null : mood.id)}
                className={cx(
                  "group relative block aspect-[4/5] overflow-hidden text-center transition-[opacity,outline-color] duration-500",
                  "outline-1 outline-offset-4",
                  isSelected ? "outline-ink" : "outline-transparent",
                  isDimmed ? "opacity-55 hover:opacity-100" : "opacity-100",
                  photo ? "bg-linen" : "bg-paper border-border border",
                )}
              >
                {photo ? (
                  <picture aria-hidden="true">
                    <source
                      type="image/avif"
                      srcSet={photo.avif}
                      sizes={SIZES}
                    />
                    <source
                      type="image/webp"
                      srcSet={photo.webp}
                      sizes={SIZES}
                    />
                    <img
                      src={photo.src}
                      srcSet={photo.srcset}
                      sizes={SIZES}
                      alt=""
                      width={photo.width}
                      height={photo.height}
                      loading="lazy"
                      decoding="async"
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1400ms] ease-[var(--ease-editorial)] motion-safe:group-hover:scale-[1.06]"
                    />
                  </picture>
                ) : (
                  <span
                    aria-hidden="true"
                    className="absolute top-[10%] left-1/2 block w-[62%] -translate-x-1/2"
                  >
                    <MoodMark card={mood} />
                  </span>
                )}

                {/* A soft shade from the foot of the photo, just deep enough to
                    carry the label on the lightest image. */}
                {photo ? (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/60 via-black/20 to-transparent"
                  />
                ) : null}

                <span
                  className={cx(
                    "absolute inset-x-0 bottom-0 flex flex-col items-center px-4 pb-6",
                    photo ? "text-white" : "text-ink",
                  )}
                >
                  <span className="type-title block text-[0.95rem] sm:text-[1rem]">
                    {mood.label}
                  </span>
                  <span
                    className={cx(
                      "mt-1.5 block text-[12px] leading-snug",
                      photo ? "text-white/85" : "text-ink-soft",
                    )}
                  >
                    {mood.line}
                  </span>
                  <span
                    aria-hidden="true"
                    className={cx(
                      "mt-3 block h-px bg-current transition-[width] duration-500",
                      isSelected ? "w-10" : "w-0 group-hover:w-6",
                    )}
                  />
                </span>
              </button>
            );
          })}
        </div>

        {/* The answer area keeps its height so choosing a mood does not make the
            page jump under the cursor. */}
        <div className="mt-12 min-h-24 text-center">
          {card && matches.length > 0 ? (
            <div className="flex flex-col items-center gap-8">
              <div>
                <p className="type-eyebrow text-gold-ink">
                  {matches.length} fragrances read as {card.label.toLowerCase()}
                </p>
                <ul className="mt-4 flex flex-wrap items-baseline justify-center gap-x-8 gap-y-2">
                  {matches.map((fragrance) => (
                    <li key={fragrance.handle}>
                      <Link
                        to={`/products/${fragrance.handle}`}
                        className="type-display-lg text-ink hover:text-gold-ink text-[1.75rem] transition-colors"
                      >
                        {fragrance.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <ButtonLink
                to={`/scent-studio?mood=${card.id}`}
                variant="outline"
                className="shrink-0"
              >
                Take it further
              </ButtonLink>
            </div>
          ) : (
            <p className="text-ink-soft mx-auto max-w-md text-sm leading-relaxed">
              Or skip ahead — the{" "}
              <Link
                to="/scent-studio"
                className="text-ink underline decoration-ink/30 underline-offset-4 hover:decoration-ink"
              >
                Scent Studio
              </Link>{" "}
              asks four questions and narrows the nine down to the ones that
              fit.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
