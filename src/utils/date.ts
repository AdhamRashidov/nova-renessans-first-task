import { addDays, differenceInCalendarDays, format, isValid, parseISO } from "date-fns";
import { enUS, ru, uz } from "date-fns/locale";
import type { Locale } from "@/i18n/config";
import type { DayRange } from "@/types/types";

export const DATE_LOCALES = { en: enUS, uz, ru };

/** The period shown in the design; the mock data is calibrated for it. */
export const DEFAULT_RANGE: DayRange = { from: "2024-03-01", to: "2024-03-30" };

/** Days are handled as `yyyy-MM-dd` strings, which sort correctly and have no time zone issues. */
export const toDay = (date: Date) => format(date, "yyyy-MM-dd");
export const fromDay = (day: string) => parseISO(day);
export const shiftDay = (day: string, amount: number) => toDay(addDays(parseISO(day), amount));
export const isDay = (value: unknown): value is string =>
  typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && isValid(parseISO(value));

export const daysInRange = ({ from, to }: DayRange) => differenceInCalendarDays(parseISO(to), parseISO(from)) + 1;
export const isInRange = (day: string, { from, to }: DayRange) => day >= from && day <= to;
export const lastDays = (to: string, amount: number): DayRange => ({ from: shiftDay(to, 1 - amount), to });
export const previousRange = (range: DayRange) => lastDays(shiftDay(range.from, -1), daysInRange(range));

const PATTERNS: Record<Locale, { full: string; short: string }> = {
  en: { full: "MMM dd, yyyy", short: "MMM d" },
  uz: { full: "dd-MMM, yyyy", short: "d-MMM" },
  ru: { full: "dd MMM yyyy", short: "d MMM" },
};

/** Mar 01, 2024 */
export const formatDay = (day: string, locale: Locale) =>
  format(parseISO(day), PATTERNS[locale].full, { locale: DATE_LOCALES[locale] });
/** Mar 1 */
export const formatShortDay = (day: string, locale: Locale) =>
  format(parseISO(day), PATTERNS[locale].short, { locale: DATE_LOCALES[locale] });
/** 01/03/2024 */
export const formatNumericDay = (day: string) => day.split("-").reverse().join("/");
