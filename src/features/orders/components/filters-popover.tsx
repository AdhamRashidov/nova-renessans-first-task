"use client";

import { Funnel } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Badge } from "@/custom/badge";
import { Button } from "@/custom/button";
import { Checkbox } from "@/custom/checkbox";
import type { UrlPatch } from "@/hooks/use-url-state";
import type { OrdersQuery } from "../orders.query";
import { PAYMENTS, SERVICES } from "../schema.orders";

interface FiltersPopoverProps {
  query: OrdersQuery;
  onChange: (patch: UrlPatch) => void;
}

interface CheckGroupProps<T extends string> {
  title: string;
  options: readonly T[];
  selected: T[];
  label: (option: T) => string;
  onChange: (selected: T[]) => void;
}

function CheckGroup<T extends string>({ title, options, selected, label, onChange }: CheckGroupProps<T>) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-semibold">{title}</legend>
      <div className="grid gap-2">
        {options.map((option) => (
          <label key={option} className="flex cursor-pointer items-center gap-2.5 text-sm">
            <Checkbox
              className="size-[18px]"
              checked={selected.includes(option)}
              onCheckedChange={(checked) =>
                onChange(checked ? [...selected, option] : selected.filter((item) => item !== option))
              }
            />
            {label(option)}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Mounted on open, so the draft always starts from the applied filters. */
function FiltersForm({ query, onSubmit }: { query: OrdersQuery; onSubmit: (patch: UrlPatch) => void }) {
  const t = useTranslations();
  const [services, setServices] = useState(query.services);
  const [payments, setPayments] = useState(query.payments);
  const [min, setMin] = useState(query.min?.toString() ?? "");
  const [max, setMax] = useState(query.max?.toString() ?? "");

  const apply = () => {
    // Entered the wrong way round: swap instead of showing an empty table.
    const [low, high] = min && max && Number(min) > Number(max) ? [max, min] : [min, max];
    onSubmit({ service: services.join(","), payment: payments.join(","), min: low, max: high });
  };

  return (
    <form
      className="grid gap-5"
      onSubmit={(event) => {
        event.preventDefault();
        apply();
      }}
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <CheckGroup
          title={t("orders.columns.service")}
          options={SERVICES}
          selected={services}
          label={(key) => t(`service.${key}`)}
          onChange={setServices}
        />
        <CheckGroup
          title={t("orders.columns.payment")}
          options={PAYMENTS}
          selected={payments}
          label={(key) => t(`payment.${key}`)}
          onChange={setPayments}
        />
      </div>
      <fieldset>
        <legend className="mb-2 text-sm font-semibold">{t("orders.columns.amount")}, $</legend>
        <div className="flex items-center gap-2">
          <Input type="number" min={0} step="any" value={min} onChange={(e) => setMin(e.target.value)} placeholder={t("orders.min")} aria-label={t("orders.min")} />
          <span aria-hidden>–</span>
          <Input type="number" min={0} step="any" value={max} onChange={(e) => setMax(e.target.value)} placeholder={t("orders.max")} aria-label={t("orders.max")} />
        </div>
      </fieldset>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" onClick={() => onSubmit({ service: null, payment: null, min: null, max: null })}>
          {t("common.reset")}
        </Button>
        <Button type="submit">{t("common.apply")}</Button>
      </div>
    </form>
  );
}

export function FiltersPopover({ query, onChange }: FiltersPopoverProps) {
  const t = useTranslations("orders");
  const [open, setOpen] = useState(false);
  const count = query.services.length + query.payments.length + Number(query.min !== null || query.max !== null);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" className="gap-2 px-3.5 sm:px-[18px]">
          <Funnel strokeWidth={1.7} />
          {t("filters")}
          {count > 0 && (
            <Badge variant="primary" size="count">
              {count}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[min(420px,calc(100vw-2rem))] p-5 shadow-float">
        <FiltersForm
          query={query}
          onSubmit={(patch) => {
            onChange({ ...patch, page: null });
            setOpen(false);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}
