"use client";

import { ArrowLeft, ArrowRight, RotateCcw } from "lucide-react";
import { useSearchParamsState as useSearchParams } from "~/hooks/use-search-params-state";
import { Link } from "~/components/ui/Link";

import { NotesImage } from "~/components/catalog/NotesImage";
import { paletteStyle } from "~/components/editorial/FragranceVisual";
import { StudioMark } from "~/components/editorial/StudioMark";
import { getCollectionById } from "~/data/fragrances";
import { GENERATED_STUDIO_IMAGES } from "~/data/studio-images.generated";
import {
  STAGES,
  isComplete,
  recommend,
  type Answers,
} from "~/data/scent-studio";
import type { Mood } from "~/data/types";
import { cx } from "~/lib/cx";


const PHOTO_SIZES = "(min-width: 1024px) 22vw, (min-width: 640px) 46vw, 92vw";

/** The photograph for one answer, from `Scent Studio/<Question>/`, if supplied. */
function studioPhoto(stage: string, option: { id: string; label: string }) {
  const label = option.label
    .toLowerCase()
    .replace(/[^a-z]+/g, "-")
    .replace(/^-|-$/g, "");
  return GENERATED_STUDIO_IMAGES.find(
    (image) =>
      image.stage === stage &&
      (image.option === label || image.option.split("-").includes(option.id)),
  );
}


/** Moods from the homepage that map onto a first-stage answer. */
const MOOD_TO_FEELING: Partial<Record<Mood, string>> = {
  bold: "powerful",
  fresh: "effortless",
  romantic: "romantic",
  mysterious: "mysterious",
};

/** A pale ground per stage, so moving through the studio changes the light. */
const STAGE_TINT = ["#F6F4EE", "#EEF4F1", "#F8F1E8", "#F6EEEF"];

export function ScentStudioPage() {
  const [params, setParams] = useSearchParams();

  const answers: Answers = {};
  for (const stage of STAGES) {
    const value = params.get(stage.id);
    if (value && stage.options.some((option) => option.id === value))
      answers[stage.id] = value;
  }

  // A mood carried from the homepage seeds the first question.
  const seed = params.get("mood") as Mood | null;
  if (!answers.feeling && seed && MOOD_TO_FEELING[seed]) {
    answers.feeling = MOOD_TO_FEELING[seed] as string;
  }

  const answeredStages = STAGES.filter((stage) => answers[stage.id]);
  const currentIndex = STAGES.findIndex((stage) => !answers[stage.id]);
  const complete = isComplete(answers);
  const current = currentIndex >= 0 ? STAGES[currentIndex] : null;

  function answer(stageId: string, optionId: string) {
    const next = new URLSearchParams(params);
    next.delete("mood");
    for (const stage of STAGES)
      if (answers[stage.id]) next.set(stage.id, answers[stage.id]);
    next.set(stageId, optionId);
    setParams(next, { preventScrollReset: true });
  }

  function back() {
    const last = answeredStages[answeredStages.length - 1];
    if (!last) return;
    const next = new URLSearchParams(params);
    next.delete("mood");
    for (const stage of STAGES)
      if (answers[stage.id]) next.set(stage.id, answers[stage.id]);
    next.delete(last.id);
    setParams(next, { preventScrollReset: true });
  }

  function restart() {
    setParams(new URLSearchParams(), { preventScrollReset: true });
  }

  const matches = complete ? recommend(answers, 3) : [];
  const tint = complete
    ? "var(--color-paper)"
    : STAGE_TINT[Math.max(0, currentIndex) % STAGE_TINT.length];

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="transition-colors duration-700"
      style={{ backgroundColor: tint }}
    >
      <div className="shell py-14 sm:py-20">
        <div className="flex items-baseline justify-between gap-6">
          <p className="type-eyebrow text-ink-faint">Scent Studio</p>
          {answeredStages.length > 0 ? (
            <button
              type="button"
              onClick={restart}
              className="text-ink-soft hover:text-forest inline-flex items-center gap-1.5 text-[11px] tracking-[0.12em] uppercase transition-colors"
            >
              <RotateCcw size={13} strokeWidth={1.5} aria-hidden="true" />
              Start again
            </button>
          ) : null}
        </div>

        {/* Progress. Each completed stage shows the answer, not just a tick. */}
        <ol className="mt-8 grid gap-3 sm:grid-cols-4">
          {STAGES.map((stage, index) => {
            const value = answers[stage.id];
            const option = stage.options.find(
              (candidate) => candidate.id === value,
            );
            const isCurrent = !complete && index === currentIndex;

            return (
              <li key={stage.id}>
                <div
                  className={cx(
                    "h-px w-full transition-colors duration-500",
                    value || isCurrent ? "bg-forest" : "bg-border",
                  )}
                />
                <p className="type-eyebrow mt-3 text-ink-faint">{stage.step}</p>
                <p
                  className={cx(
                    "mt-1 text-sm",
                    option
                      ? "text-forest"
                      : isCurrent
                        ? "text-ink-soft"
                        : "text-ink-faint",
                  )}
                >
                  {option ? option.label : isCurrent ? "Choosing…" : "—"}
                </p>
              </li>
            );
          })}
        </ol>

        {current ? (
          <section
            key={current.id}
            className="rise mt-16"
            aria-labelledby="stage-question"
          >
            <h1
              id="stage-question"
              className="type-display-xl text-forest max-w-3xl"
            >
              {current.question}
            </h1>
            <p className="type-lede mt-5 max-w-xl">{current.lede}</p>

            {current.options.every((option) =>
              studioPhoto(current.id, option),
            ) ? (
              <ul
                className={cx(
                  "mt-12 grid grid-cols-2 gap-3 sm:gap-4",
                  current.options.length === 3
                    ? "sm:grid-cols-3"
                    : "lg:grid-cols-4",
                )}
              >
                {current.options.map((option) => {
                  const photo = studioPhoto(current.id, option)!;
                  return (
                    <li key={option.id}>
                      <button
                        type="button"
                        onClick={() => answer(current.id, option.id)}
                        className="group bg-linen relative block aspect-[4/5] w-full overflow-hidden text-center"
                      >
                        <picture aria-hidden="true">
                          <source
                            type="image/avif"
                            srcSet={photo.avif}
                            sizes={PHOTO_SIZES}
                          />
                          <source
                            type="image/webp"
                            srcSet={photo.webp}
                            sizes={PHOTO_SIZES}
                          />
                          <img
                            src={photo.src}
                            srcSet={photo.srcset}
                            sizes={PHOTO_SIZES}
                            alt=""
                            width={photo.width}
                            height={photo.height}
                            decoding="async"
                            className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1400ms] ease-[var(--ease-editorial)] motion-safe:group-hover:scale-[1.06]"
                          />
                        </picture>
                        <span
                          aria-hidden="true"
                          className="absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-black/65 via-black/25 to-transparent"
                        />
                        <span className="absolute inset-x-0 bottom-0 flex flex-col items-center px-4 pb-6 text-white sm:pb-8">
                          <span className="type-title text-[0.95rem] sm:text-[1.05rem]">
                            {option.label}
                          </span>
                          <span className="mt-1.5 text-[12px] leading-snug text-white/85 sm:text-sm">
                            {option.hint}
                          </span>
                          <span className="mt-4 inline-flex items-center gap-1.5 border-b border-white/50 pb-1 text-[10px] font-medium tracking-[0.22em] uppercase transition-colors group-hover:border-white sm:text-[11px]">
                            Choose
                            <ArrowRight
                              size={12}
                              strokeWidth={1.5}
                              aria-hidden="true"
                              className="transition-transform duration-300 motion-safe:group-hover:translate-x-1"
                            />
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <ul className="bg-border border-border mt-12 grid gap-px border sm:grid-cols-2 lg:grid-cols-4">
                {current.options.map((option) => (
                  <li key={option.id}>
                    <button
                      type="button"
                      onClick={() => answer(current.id, option.id)}
                      className="group bg-paper hover:bg-cloud text-ink relative flex h-full w-full flex-col items-center overflow-hidden p-8 text-center transition-colors duration-700"
                    >
                      {/* The mark answers the question in the stage's own
                          language — rings for feeling, a horizon for occasion. */}
                      <span
                        aria-hidden="true"
                        className="mb-5 block aspect-square w-full max-w-[9rem] opacity-90 transition-transform duration-[700ms] ease-[cubic-bezier(0.22,0.61,0.36,1)] motion-safe:group-hover:scale-105"
                      >
                        <StudioMark stage={current.id} option={option} />
                      </span>

                      <span className="type-title text-[1rem]">
                        {option.label}
                      </span>
                      <span className="text-ink-soft mt-2 text-sm leading-snug">
                        {option.hint}
                      </span>

                      <span className="text-gold-ink mt-auto inline-flex items-center gap-1.5 pt-6 text-[11px] font-medium tracking-[0.22em] uppercase">
                        Choose
                        <ArrowRight
                          size={13}
                          strokeWidth={1.5}
                          aria-hidden="true"
                          className="transition-transform duration-300 motion-safe:group-hover:translate-x-1"
                        />
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {answeredStages.length > 0 ? (
              <button
                type="button"
                onClick={back}
                className="text-ink-soft hover:text-forest mt-10 inline-flex items-center gap-2 text-[12px] tracking-[0.14em] uppercase transition-colors"
              >
                <ArrowLeft size={14} strokeWidth={1.5} aria-hidden="true" />
                Back
              </button>
            ) : null}
          </section>
        ) : null}

        {complete ? (
          <section className="rise mt-16" aria-labelledby="result-heading">
            <p className="type-eyebrow text-gold-ink">Your signature</p>
            <h1
              id="result-heading"
              className="type-display-xl text-forest mt-5 max-w-3xl"
            >
              {matches.length === 1
                ? "One fragrance fits what you described."
                : `${matches.length} fragrances fit what you described.`}
            </h1>
            <p className="type-lede mt-5 max-w-xl">
              Ranked by how many of your answers each one actually matches.
              Every reason below comes from that fragrance's own notes and
              collection — nothing is guessed.
            </p>

            <ul className="mt-14 flex flex-col gap-14">
              {matches.map((match, index) => {
                const { fragrance } = match;
                return (
                  <li key={fragrance.handle}>
                    <div
                      style={paletteStyle(fragrance)}
                      className="grid gap-8 sm:grid-cols-[14rem_1fr] sm:items-start sm:gap-10"
                    >
                      <Link
                        to={`/products/${fragrance.handle}`}
                        className="group block"
                      >
                        <NotesImage
                          fragrance={fragrance}
                          sizes="(min-width: 640px) 14rem, 92vw"
                        />
                      </Link>

                      <div>
                        <p className="type-eyebrow text-ink-faint">
                          {index === 0 ? "Closest match" : `Also worth trying`}{" "}
                          · {getCollectionById(fragrance.collection).navLabel}
                        </p>

                        <h2 className="type-display-xl text-forest mt-3 text-[2.5rem]">
                          {fragrance.name}
                        </h2>
                        <p className="type-tagline tint-accent-text mt-1 text-lg">
                          {fragrance.meaning}
                        </p>
                        <p className="type-tagline text-ink mt-4 text-xl leading-snug">
                          “{fragrance.tagline}”
                        </p>

                        <h3 className="type-eyebrow text-ink-faint mt-7">
                          Why this one
                        </h3>
                        <ul className="mt-3 flex flex-col gap-2">
                          {match.reasons.map((reason) => (
                            <li
                              key={reason.text}
                              className="text-ink-soft flex gap-3 text-sm"
                            >
                              <span
                                aria-hidden="true"
                                className="tint-accent-text"
                              >
                                —
                              </span>
                              {reason.text}
                            </li>
                          ))}
                        </ul>

                        <Link
                          to={`/products/${fragrance.handle}`}
                          className="text-forest group mt-7 inline-flex items-center gap-2 text-[12px] tracking-[0.14em] uppercase"
                        >
                          Discover {fragrance.name}
                          <ArrowRight
                            size={14}
                            strokeWidth={1.5}
                            aria-hidden="true"
                            className="transition-transform duration-300 motion-safe:group-hover:translate-x-1"
                          />
                        </Link>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="border-border mt-16 flex flex-wrap items-center gap-6 border-t pt-10">
              <button
                type="button"
                onClick={restart}
                className="border-forest text-forest hover:bg-forest hover:text-paper rounded-button inline-flex h-11 items-center gap-2 border px-6 text-[12px] tracking-[0.14em] uppercase transition-colors"
              >
                <RotateCcw size={13} strokeWidth={1.5} aria-hidden="true" />
                Take it again
              </button>
              <Link
                to="/fragrance-library"
                className="text-ink-soft hover:text-forest text-[12px] tracking-[0.14em] uppercase transition-colors"
              >
                Browse all nine
              </Link>
            </div>
          </section>
        ) : null}
      </div>
    </main>
  );
}
