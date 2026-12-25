"use client";

import { useEffect, useState } from "react";

/**
 * True once the page has scrolled past `threshold`. Used by the header to
 * change from transparent to a solid surface. Starts `false` on the server, so
 * the first paint matches the top-of-page state.
 */
export function useScrolled(threshold = 24): boolean {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const read = () => setScrolled(window.scrollY > threshold);
    read();
    window.addEventListener("scroll", read, { passive: true });
    return () => window.removeEventListener("scroll", read);
  }, [threshold]);

  return scrolled;
}
