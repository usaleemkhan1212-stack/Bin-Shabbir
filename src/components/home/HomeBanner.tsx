"use client";

import { Pause, Play } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "~/components/ui/Link";

import { HOME_BANNERS, type HomeBanner as Banner } from "~/data/banners";
import { cx } from "~/lib/cx";

/** How long each banner holds before the next fades in. */
const DWELL_MS = 7000;

/**
 * The hero: the house's own campaign banners, full-bleed, crossfading.
 *
 * The banners carry their own headlines, so nothing is laid over the artwork
 * except the controls along the bottom edge. Each slide gets a slow push-in
 * while it holds. It advances on its own only while the visitor has not asked
 * for reduced motion, pauses on hover and focus, and has a visible pause
 * button — a slideshow that cannot be stopped is a control the visitor lacks.
 */
export function HomeBanner({ banners = HOME_BANNERS }: { banners?: Banner[] }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const rootRef = useRef<HTMLElement>(null);

  const count = banners.length;
  const running = count > 1 && !paused && !hovered && !reducedMotion;

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => setActive((index) => (index + 1) % count), DWELL_MS);
    return () => window.clearTimeout(timer);
  }, [running, active, count]);

  const go = useCallback((index: number) => setActive(((index % count) + count) % count), [count]);

  if (count === 0) return null;
  const current = banners[active];

  return (
    <section
      ref={rootRef}
      aria-roledescription="carousel"
      aria-label="Featured fragrances"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={(event) => {
        if (!rootRef.current?.contains(event.relatedTarget as Node)) setHovered(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") go(active - 1);
        if (event.key === "ArrowRight") go(active + 1);
      }}
      className="bg-forest-deep relative"
    >
      {/* The frame keeps the artwork's own 16:9 on phones, and on wide screens
          is held to the viewport so the whole banner is seen without a scroll. */}
      <div className="relative h-[56.25vw] w-full overflow-hidden sm:h-[min(56.25vw,calc(100svh-5.5rem))] sm:min-h-[26rem]">
        {banners.map((banner, index) => {
          const isActive = index === active;
          return (
            <div
              key={banner.handle}
              role="group"
              aria-roledescription="slide"
              aria-label={`${banner.name}, ${index + 1} of ${count}`}
              aria-hidden={!isActive}
              className={cx(
                "absolute inset-0 transition-opacity duration-[1400ms] ease-[var(--ease-editorial)]",
                isActive ? "z-10 opacity-100" : "z-0 opacity-0",
              )}
            >
              <Link
                to={banner.href}
                prefetch="intent"
                tabIndex={isActive ? 0 : -1}
                className="block h-full w-full focus-visible:outline-offset-[-6px] focus-visible:outline-white"
              >
                <picture>
                  <source type="image/avif" srcSet={banner.avif} sizes="100vw" />
                  <source type="image/webp" srcSet={banner.webp} sizes="100vw" />
                  <img
                    src={banner.src}
                    srcSet={banner.srcset}
                    sizes="100vw"
                    alt={banner.alt}
                    width={banner.width}
                    height={banner.height}
                    loading={index === 0 ? "eager" : "lazy"}
                    fetchPriority={index === 0 ? "high" : undefined}
                    decoding="async"
                    // Re-keyed per activation so the push-in restarts each time.
                    key={isActive ? `on-${active}` : "off"}
                    className={cx(
                      "absolute inset-0 h-full w-full object-cover object-[30%_50%]",
                      isActive && "motion-safe:animate-[hero-drift_9s_var(--ease-editorial)_both]",
                    )}
                  />
                </picture>
              </Link>
            </div>
          );
        })}

        {/* A low shade so the controls read over any banner. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 hidden h-40 bg-gradient-to-t from-black/45 to-transparent sm:block"
        />

        <Controls
          banners={banners}
          active={active}
          running={running}
          paused={paused}
          onSelect={go}
          onTogglePause={() => setPaused((value) => !value)}
          className="absolute inset-x-0 bottom-0 z-30 hidden text-white sm:block"
        />
      </div>

      {/* Phones: the controls sit under the artwork, on the page. */}
      <Controls
        banners={banners}
        active={active}
        running={running}
        paused={paused}
        onSelect={go}
        onTogglePause={() => setPaused((value) => !value)}
        className="bg-paper text-ink sm:hidden"
      />

      <p aria-live="polite" className="sr-only">
        {`Showing ${current.name}`}
      </p>
    </section>
  );
}

function Controls({
  banners,
  active,
  running,
  paused,
  onSelect,
  onTogglePause,
  className,
}: {
  banners: Banner[];
  active: number;
  running: boolean;
  paused: boolean;
  onSelect: (index: number) => void;
  onTogglePause: () => void;
  className?: string;
}) {
  const current = banners[active];
  if (!current) return null;

  return (
    <div className={className}>
      <div className="shell flex items-end justify-between gap-6 py-5 sm:py-8">
        <div className="flex items-end gap-5 sm:gap-8">
          {banners.length > 1 ? (
            <div role="tablist" aria-label="Choose a banner" className="flex items-end gap-5 sm:gap-8">
              {banners.map((banner, index) => {
                const isActive = index === active;
                return (
                  <button
                    key={banner.handle}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => onSelect(index)}
                    className={cx(
                      "group flex flex-col items-start gap-2.5 text-[10px] font-medium tracking-[0.24em] uppercase transition-opacity duration-500 sm:text-[11px]",
                      isActive ? "opacity-100" : "opacity-55 hover:opacity-90",
                    )}
                  >
                    {banner.name}
                    <span className="relative block h-px w-12 overflow-hidden bg-current/30 sm:w-16">
                      <span
                        key={isActive ? `run-${active}` : "idle"}
                        className={cx(
                          "absolute inset-0 origin-left bg-current",
                          isActive
                            ? running
                              ? "animate-[hero-progress_7000ms_linear_both]"
                              : "scale-x-100"
                            : "scale-x-0",
                        )}
                      />
                    </span>
                  </button>
                );
              })}
            </div>
          ) : null}

          {banners.length > 1 ? (
            <button
              type="button"
              onClick={onTogglePause}
              aria-label={paused ? "Play slideshow" : "Pause slideshow"}
              className="-mb-1 inline-flex h-7 w-7 items-center justify-center opacity-70 transition-opacity hover:opacity-100"
            >
              {paused ? (
                <Play size={13} strokeWidth={1.5} aria-hidden="true" />
              ) : (
                <Pause size={13} strokeWidth={1.5} aria-hidden="true" />
              )}
            </button>
          ) : null}
        </div>

        {/* On phones the banner itself is the link; the row has no room for this. */}
        <Link to={current.href} prefetch="intent" className="link-line hidden shrink-0 sm:inline-flex">
          Discover {current.name}
        </Link>
      </div>
    </div>
  );
}
