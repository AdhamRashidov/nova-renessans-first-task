"use client";

import dynamic from "next/dynamic";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { CalendarIcon } from "@/assets/icons";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/custom/button";
import { useMediaQuery } from "@/hooks/use-media-query";
import { cn } from "@/lib/utils";
import type { DayRange } from "@/types/types";
import { DATE_LOCALES, DEFAULT_RANGE, formatDay, fromDay, lastDays, toDay } from "@/utils/date";

const Calendar = dynamic(() => import("@/custom/calendar").then((module) => module.Calendar), {
  loading: () => <Skeleton className="m-3 h-[290px] w-[230px] md:w-[480px]" />,
});

const PRESETS = [
  { key: "last7", days: 7 },
  { key: "last30", days: 30 },
  { key: "last90", days: 90 },
] as const;

interface DateRangePickerProps {
  value: DayRange | null;
  onChange: (range: DayRange | null) => void;
  /** Offers "All time", reported as `null`. */
  allowAll?: boolean;
  className?: string;
}

export function DateRangePicker({ value, onChange, allowAll, className }: DateRangePickerProps) {
  const t = useTranslations();
  const locale = useLocale();
  const isWide = useMediaQuery("(min-width: 768px)");
  const [open, setOpen] = useState(false);
  /** First clicked day, while the second one is still to be chosen. */
  const [start, setStart] = useState<string | null>(null);

  const changeOpen = (next: boolean) => {
    setOpen(next);
    setStart(null);
  };
  const commit = (range: DayRange | null) => {
    onChange(range);
    changeOpen(false);
  };
  const pickDay = (date: Date) => {
    const day = toDay(date);
    if (!start) setStart(day);
    else commit(day < start ? { from: day, to: start } : { from: start, to: day });
  };

  const selected = start
    ? { from: fromDay(start), to: undefined }
    : value
      ? { from: fromDay(value.from), to: fromDay(value.to) }
      : undefined;

  return (
    <Popover open={open} onOpenChange={changeOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" className={cn("gap-[11px] text-[15px] font-semibold", className)}>
          <CalendarIcon />
          <span className="tabular">
            {value ? `${formatDay(value.from, locale)} - ${formatDay(value.to, locale)}` : t("date.allTime")}
          </span>
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-auto p-0 shadow-float" aria-label={t("date.range")}>
        <Calendar
          mode="range"
          locale={DATE_LOCALES[locale]}
          numberOfMonths={isWide ? 2 : 1}
          defaultMonth={value ? fromDay(value.from) : fromDay(DEFAULT_RANGE.from)}
          selected={selected}
          onSelect={(_, day) => pickDay(day)}
        />
        <div className="flex flex-wrap gap-1.5 border-t p-3">
          {PRESETS.map(({ key, days }) => (
            <Button
              key={key}
              variant="secondary"
              size="sm"
              onClick={() => commit(lastDays(value?.to ?? DEFAULT_RANGE.to, days))}
            >
              {t(`date.${key}`)}
            </Button>
          ))}
          {allowAll && (
            <Button variant="secondary" size="sm" onClick={() => commit(null)}>
              {t("date.allTime")}
            </Button>
          )}
          <Button variant="ghost" size="sm" className="ml-auto" onClick={() => commit(DEFAULT_RANGE)}>
            {t("common.reset")}
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
