"use client";

import { useCallback, useMemo } from "react";
import type { DayRange } from "@/types/types";
import { DEFAULT_RANGE, isDay } from "@/utils/date";
import { useUrlState } from "./use-url-state";

type Params = { get: (key: string) => string | null };

/** `null` means "all time". */
export function parseRange(params: Params): DayRange | null {
  if (params.get("range") === "all") return null;
  const from = params.get("from");
  const to = params.get("to");
  return isDay(from) && isDay(to) && from <= to ? { from, to } : DEFAULT_RANGE;
}

export function rangeToParams(range: DayRange | null) {
  if (!range) return { range: "all", from: null, to: null };
  const isDefault = range.from === DEFAULT_RANGE.from && range.to === DEFAULT_RANGE.to;
  return { range: null, from: isDefault ? null : range.from, to: isDefault ? null : range.to };
}

export function useDayRange() {
  const [params, setParams] = useUrlState();
  const range = useMemo(() => parseRange(params), [params]);
  const setRange = useCallback((next: DayRange | null) => setParams({ ...rangeToParams(next), page: null }), [setParams]);
  return [range, setRange] as const;
}
