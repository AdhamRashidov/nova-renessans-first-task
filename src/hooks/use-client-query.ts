"use client";

import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * `useQuery` for data that exists only in the browser. The server always renders the loading state, but the cache may
 * already be filled when a page hydrates, so the first client render has to report "loading" as well.
 * Later navigations are not hydration and get the cached data at once.
 */
export function useClientQuery<T, K extends readonly unknown[]>(options: UseQueryOptions<T, Error, T, K>) {
  const isHydrated = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const { data, isLoading, isError, refetch } = useQuery(options);

  return { data: isHydrated ? data : undefined, isLoading: !isHydrated || isLoading, isError, refetch };
}
