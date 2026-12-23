"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState, type ComponentProps } from "react";
import { CalendarIcon } from "@/assets/icons";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/custom/button";
import { Calendar } from "@/custom/calendar";
import { cn } from "@/lib/utils";
import { DATE_LOCALES, formatDay, fromDay, toDay } from "@/utils/date";

interface DatePickerProps extends Omit<ComponentProps<typeof Button>, "value" | "onChange"> {
  value?: string;
  onChange: (day: string) => void;
}

/** Extra props reach the trigger, so it works inside <FormControl>. */
export function DatePicker({ value, onChange, className, ...props }: DatePickerProps) {
  const t = useTranslations("date");
  const locale = useLocale();
  const [open, setOpen] = useState(false);
  const date = value ? fromDay(value) : undefined;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          className={cn("justify-between border-input px-3 text-sm font-normal aria-invalid:border-destructive", className)}
          {...props}
        >
          {value ? formatDay(value, locale) : <span className="text-placeholder">{t("pick")}</span>}
          <CalendarIcon className="size-[18px] text-muted-foreground" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto p-0 shadow-float">
        <Calendar
          mode="single"
          required
          locale={DATE_LOCALES[locale]}
          defaultMonth={date}
          selected={date}
          onSelect={(next) => {
            onChange(toDay(next));
            setOpen(false);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}
