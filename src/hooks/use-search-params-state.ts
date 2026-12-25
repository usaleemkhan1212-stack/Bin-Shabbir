"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";

type SetOptions = { replace?: boolean; preventScrollReset?: boolean };

/**
 * React Router's `useSearchParams` shape on top of Next's router, so the
 * filter and quiz pages keep their state in the URL exactly as before.
 */
export function useSearchParamsState(): [
  URLSearchParams,
  (next: URLSearchParams, options?: SetOptions) => void,
] {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const setParams = useCallback(
    (next: URLSearchParams, options: SetOptions = {}) => {
      const query = next.toString();
      const url = query ? `${pathname}?${query}` : pathname;
      const navigate = options.replace ? router.replace : router.push;
      navigate(url, { scroll: !options.preventScrollReset });
    },
    [pathname, router],
  );

  return [new URLSearchParams(params?.toString() ?? ""), setParams];
}
