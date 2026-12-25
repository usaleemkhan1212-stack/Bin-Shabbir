"use client";

import { useEffect, useRef, useState } from "react";

import { cx } from "~/lib/cx";

/**
 * Scroll entrance for editorial blocks.
 *
 * The resting state is visible. The hidden state is only applied once the
 * component has mounted and confirmed the browser supports IntersectionObserver
 * and the visitor has not asked for reduced motion — so with no JavaScript, a
 * failed hydration, or `prefers-reduced-motion`, the content is simply there.
 */
export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"static" | "hidden" | "shown">("static");

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    if (
      typeof IntersectionObserver === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    // Anything already on screen at mount stays put; only below-the-fold blocks
    // get the entrance, so the first paint is never animated.
    const rect = element.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.9) return;

    setState("hidden");

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          setState("shown");
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.05 },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={state === "shown" ? { transitionDelay: `${delay}ms` } : undefined}
      className={cx(
        "motion-safe:transition-[opacity,transform] motion-safe:duration-[800ms] motion-safe:ease-[cubic-bezier(0.22,0.61,0.36,1)]",
        state === "hidden" && "opacity-0 motion-safe:translate-y-5",
        className,
      )}
    >
      {children}
    </div>
  );
}
