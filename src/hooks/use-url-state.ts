"use client";

import { useSearchParams } from "next/navigation";
import { useCallback } from "react";

export type UrlPatch = Record<string, string | null>;

/**
 * Keeps view state in the query string, so it survives a refresh and can be shared.
 * `history.replaceState` is integrated with the Next.js router: `useSearchParams`
 * updates without a request to the server.
 */
export function useUrlState() {
  const params = useSearchParams();

  const setParams = useCallback((patch: UrlPatch) => {
    const next = new URLSearchParams(window.location.search);
    for (const [key, value] of Object.entries(patch)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    const query = next.toString();
    window.history.replaceState(null, "", query ? `?${query}` : window.location.pathname);
  }, []);

  return [params, setParams] as const;
}
