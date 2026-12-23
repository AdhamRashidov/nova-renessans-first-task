"use client";

import { useTranslations } from "next-intl";
import { Pagination } from "@/components/common/pagination";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PAGE_SIZES } from "../orders.query";
import type { OrdersTableState } from "../useOrdersTable";

export function OrdersFooter({ table }: { table: OrdersTableState }) {
  const t = useTranslations("orders");
  const { rows, pageRows, start, page, pages, query, setParams } = table;
  if (!rows.length) return null;

  return (
    <div className="mt-[38px] flex flex-wrap items-center justify-between gap-4 pb-2">
      <div className="flex items-center gap-3 text-sm text-muted-foreground">
        <Select value={String(query.size)} onValueChange={(size) => setParams({ size, page: null })}>
          <SelectTrigger size="sm" aria-label={t("perPage")} className="border-border bg-card text-foreground">
            <SelectValue />
          </SelectTrigger>
          <SelectContent position="popper">
            {PAGE_SIZES.map((size) => (
              <SelectItem key={size} value={String(size)}>
                {size}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <span className="tabular">{t("showing", { from: start + 1, to: start + pageRows.length, total: rows.length })}</span>
      </div>
      <Pagination
        page={page}
        pages={pages}
        label={t("pagination")}
        pageLabel={(item) => t("page", { page: item })}
        onChange={(next) => setParams({ page: next === 1 ? null : String(next) })}
      />
    </div>
  );
}
