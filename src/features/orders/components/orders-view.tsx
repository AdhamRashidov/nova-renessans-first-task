"use client";

import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { DateRangePicker } from "@/components/common/date-range-picker";
import { ErrorState } from "@/components/common/error-state";
import { PageHeader } from "@/components/common/page-header";
import { Button } from "@/custom/button";
import { rangeToParams } from "@/hooks/use-day-range";
import { exportOrders } from "../orders.file";
import type { Order } from "../schema.orders";
import { useSetOrdersStatus } from "../useOrders";
import { useOrdersTable } from "../useOrdersTable";
import { ExportMenu } from "./export-menu";
import { FiltersPopover } from "./filters-popover";
import { OrdersFooter } from "./orders-footer";
import { OrdersTable } from "./orders-table";
import { SearchInput } from "./search-input";
import { SelectionBar } from "./selection-bar";
import { StatusTabs } from "./status-tabs";

const loadForm = () => import("./order-form-dialog");
const loadDetails = () => import("./order-details");
const loadDelete = () => import("./delete-dialog");
const loadImport = () => import("./import-dialog");

const OrderFormDialog = dynamic(() => loadForm().then((module) => module.OrderFormDialog));
const OrderDetails = dynamic(() => loadDetails().then((module) => module.OrderDetails));
const DeleteDialog = dynamic(() => loadDelete().then((module) => module.DeleteDialog));
const ImportDialog = dynamic(() => loadImport().then((module) => module.ImportDialog));

/** Fetched once the page is idle, so the first click opens a dialog without waiting for the network. */
const preloadDialogs = () => void Promise.allSettled([loadForm(), loadDetails(), loadDelete(), loadImport()]);

type Overlay =
  | { type: "form"; order?: Order }
  | { type: "details"; order: Order }
  | { type: "delete"; ids: string[] }
  | { type: "import" };

export function OrdersView() {
  const t = useTranslations("orders");
  const table = useOrdersTable();
  const { query, setParams, selection } = table;
  const { mutate: setStatus } = useSetOrdersStatus();

  useEffect(() => {
    const timer = setTimeout(preloadDialogs, 1200);
    return () => clearTimeout(timer);
  }, []);

  // The content is kept while `open` is false, so the closing animation has something to show.
  const [overlay, setOverlay] = useState<{ content: Overlay; open: boolean; key: number } | null>(null);
  const show = useCallback(
    (content: Overlay) => setOverlay((previous) => ({ content, open: true, key: (previous?.key ?? 0) + 1 })),
    [],
  );
  const setOpen = useCallback((open: boolean) => setOverlay((previous) => previous && { ...previous, open }), []);

  // Stable identities keep the memoized rows from re-rendering.
  const actions = useMemo(
    () => ({
      onView: (order: Order) => show({ type: "details", order }),
      onEdit: (order: Order) => show({ type: "form", order }),
      onDelete: (order: Order) => show({ type: "delete", ids: [order.id] }),
      onStatus: (order: Order, status: Order["status"]) => setStatus({ ids: [order.id], status }),
    }),
    [show, setStatus],
  );

  const exportRows = (rows: Order[], format: "csv" | "json") => {
    exportOrders(rows, format);
    toast.success(t("exported", { count: rows.length }));
  };

  if (table.isError) return <ErrorState onRetry={table.refetch} />;

  const content = overlay?.content;
  const overlayKey = overlay?.key;
  const overlayState = { open: overlay?.open ?? false, onOpenChange: setOpen };

  return (
    <div className="lg:px-3">
      <PageHeader title={t("title")} subtitle={t("subtitle")}>
        <ExportMenu
          disabled={!table.rows.length}
          onExport={(format) => exportRows(table.rows, format)}
          onImport={() => show({ type: "import" })}
        />
        <Button size="lg" className="gap-1.5" onClick={() => show({ type: "form" })}>
          <span aria-hidden>+</span> {t("addNew")}
        </Button>
      </PageHeader>

      <StatusTabs value={query.status} counts={table.isLoading ? undefined : table.counts} onChange={(status) => setParams({ status, page: null })} />

      <div className="my-[22px] flex flex-wrap items-center justify-between gap-3">
        <SearchInput value={query.search} onChange={(search) => setParams({ q: search, page: null })} />
        <div className="flex flex-wrap items-center gap-2 sm:gap-[13px]">
          <DateRangePicker
            allowAll
            value={query.range}
            onChange={(range) => setParams({ ...rangeToParams(range), page: null })}
          />
          <FiltersPopover query={query} onChange={setParams} />
        </div>
      </div>

      <OrdersTable
        orders={table.pageRows}
        isLoading={table.isLoading}
        size={query.size}
        sort={query.sort}
        onSort={table.toggleSort}
        selection={selection}
        actions={actions}
        onClearFilters={table.clearFilters}
      />
      <OrdersFooter table={table} />

      <SelectionBar
        count={selection.orders.length}
        onStatus={(status) => setStatus({ ids: selection.orders.map(({ id }) => id), status })}
        onExport={() => exportRows(selection.orders, "csv")}
        onDelete={() => show({ type: "delete", ids: selection.orders.map(({ id }) => id) })}
        onClear={selection.clear}
      />

      {content?.type === "form" && (
        <OrderFormDialog
          key={overlayKey}
          {...overlayState}
          order={content.order}
          defaultDate={query.range?.to}
          isVisible={table.isVisible}
          onShow={table.showOrder}
        />
      )}
      {content?.type === "details" && (
        <OrderDetails
          key={overlayKey}
          {...overlayState}
          order={content.order}
          onEdit={actions.onEdit}
          onDelete={actions.onDelete}
        />
      )}
      {content?.type === "delete" && <DeleteDialog key={overlayKey} {...overlayState} ids={content.ids} />}
      {content?.type === "import" && <ImportDialog key={overlayKey} {...overlayState} />}
    </div>
  );
}
