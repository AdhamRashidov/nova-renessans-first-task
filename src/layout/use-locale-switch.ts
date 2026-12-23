"use client";

import { useLocale } from "next-intl";
import { useTransition } from "react";
import { setLocale } from "@/i18n/actions";
import type { Locale } from "@/i18n/config";

export function useLocaleSwitch() {
  const locale = useLocale();
  const [pending, startTransition] = useTransition();
  const change = (next: string) => startTransition(() => setLocale(next as Locale));
  return { locale, pending, change };
}
