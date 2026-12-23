export const LOCALES = ["en", "uz", "ru"] as const;
export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "en";
export const LOCALE_COOKIE = "locale";
export const LOCALE_LABELS: Record<Locale, string> = { en: "English", uz: "O‘zbekcha", ru: "Русский" };

export const isLocale = (value: unknown): value is Locale => LOCALES.includes(value as Locale);
