"use client";

import { ArrowUp, SearchX } from "lucide-react";
import { useTranslations } from "next-intl";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/custom/button";
import { Checkbox } from "@/custom/checkbox";
import { cn } from "@/lib/utils";
import type { Sort, SortField } from "../orders.query";
import type { Order } from "../schema.orders";
import type { OrdersTableState } from "../useOrdersTable";
import { OrderRow, type OrderRowActions } from "./order-row";

const COLUMNS: { field: SortField; width: string }[] = [
  { field: "id", width: "w-[111px]" },
  { field: "customerName", width: "w-[168px]" },
  { field: "service", width: "w-[152px]" },
  { field: "date", width: "w-[112px]" },
  { field: "amount", width: "w-[104px]" },
  { field: "payment", width: "w-[160px]" },
  { field: "status", width: "w-[118px]" },
];
const COLUMN_COUNT = COLUMNS.length + 2;

interface OrdersTableProps {
  orders: Order[];
  isLoading: boolean;
  size: number;
  sort: Sort | null;
  onSort: (field: SortField) => void;
  selection: OrdersTableState["selection"];
  actions: OrderRowActions;
  onClearFilters: () => void;
}

export function OrdersTable({ orders, isLoading, size, sort, onSort, selection, actions, onClearFilters }: OrdersTableProps) {
  const t = useTranslations("orders");
  const selectedHere = orders.filter(({ id }) => selection.ids.has(id)).length;
  const allSelected = orders.length > 0 && selectedHere === orders.length;

  return (
    <div className="overflow-hidden rounded-md border border-input/80 bg-card shadow-card">
      <Table className="min-w-[1020px] table-fixed text-[14.5px]">
        <TableHeader>
          <TableRow className="bg-table-header hover:bg-table-header">
            <TableHead className="h-[49px] w-[55px] pl-[21px]">
              <Checkbox
                className="block translate-y-0!"
                aria-label={t("selectAll")}
                disabled={!orders.length}
                checked={allSelected || (selectedHere > 0 && "indeterminate")}
                onCheckedChange={(checked) => selection.toggle(orders.map(({ id }) => id), checked === true)}
              />
            </TableHead>
            {COLUMNS.map(({ field, width }) => {
              const active = sort?.field === field;
              return (
                <TableHead
                  key={field}
                  aria-sort={active ? (sort.desc ? "descending" : "ascending") : undefined}
                  className={cn("h-[49px] p-0", width)}
                >
                  <button
                    type="button"
                    onClick={() => onSort(field)}
                    className="group flex h-8 max-w-full items-center gap-1 rounded-sm font-medium outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40"
                  >
                    <span className="truncate">{t(`columns.${field}`)}</span>
                    <ArrowUp
                      className={cn(
                        "size-3.5 shrink-0 transition-[opacity,rotate] duration-200",
                        active ? "text-link" : "opacity-0 group-hover:opacity-50",
                        active && sort.desc && "rotate-180",
                      )}
                    />
                  </button>
                </TableHead>
              );
            })}
            <TableHead className="w-11">
              <span className="sr-only">{t("columns.actions")}</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading &&
            Array.from({ length: size }, (_, i) => (
              <TableRow key={i} className="h-[55px]">
                <TableCell colSpan={COLUMN_COUNT} className="px-[21px]">
                  <Skeleton className="h-5" />
                </TableCell>
              </TableRow>
            ))}
          {orders.map((order) => (
            <OrderRow
              key={order.id}
              order={order}
              selected={selection.ids.has(order.id)}
              onToggle={selection.toggle}
              {...actions}
            />
          ))}
          {!isLoading && !orders.length && (
            <TableRow className="hover:bg-transparent">
              <TableCell colSpan={COLUMN_COUNT} className="h-80 text-center">
                <SearchX className="mx-auto size-9 text-muted-foreground" strokeWidth={1.5} />
                <p className="mt-3 text-base font-semibold">{t("emptyTitle")}</p>
                <p className="mt-1 text-muted-foreground">{t("emptyHint")}</p>
                <Button variant="outline" className="mt-4" onClick={onClearFilters}>
                  {t("clearFilters")}
                </Button>
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
