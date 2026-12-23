"use client";

import { Languages } from "lucide-react";
import { useTranslations } from "next-intl";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LOCALE_LABELS, LOCALES } from "@/i18n/config";
import { useLocaleSwitch } from "./use-locale-switch";

export function LanguageSwitch() {
  const t = useTranslations("profile");
  const { locale, pending, change } = useLocaleSwitch();

  return (
    <Select value={locale} onValueChange={change} disabled={pending}>
      <SelectTrigger aria-label={t("language")} className="bg-card">
        <Languages />
        <SelectValue />
      </SelectTrigger>
      <SelectContent position="popper" align="end">
        {LOCALES.map((item) => (
          <SelectItem key={item} value={item}>
            {LOCALE_LABELS[item]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
