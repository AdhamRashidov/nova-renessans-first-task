"use client";

import { useTranslations } from "next-intl";
import { useCallback, useMemo, useState } from "react";
import { useUrlState } from "@/hooks/use-url-state";
import { parseOrdersQuery, queryOrders, type SortField } from "./orders.query";
import type { Order } from "./schema.orders";
import { useOrders } from "./useOrders";

const NO_ORDERS: Order[] = [];
const NO_FILTERS = { q: null, status: null, service: null, payment: null, min: null, max: null, page: null };

/** View state of the Orders page: URL query -> visible rows, plus the row selection. */
export function useOrdersTable() {
  const t = useTranslations();
  const { data: orders = NO_ORDERS, isLoading, isError, refetch } = useOrders();
  const [params, setParams] = useUrlState();
  const [selectedIds, setSelectedIds] = useState<ReadonlySet<string>>(new Set());

  const query = useMemo(() => parseOrdersQuery(params), [params]);
  const labels = useCallback((order: Order) => `${t(`service.${order.service}`)} ${t(`payment.${order.payment}`)}`, [t]);
  const result = useMemo(() => queryOrders(orders, query, labels), [orders, query, labels]);

  // Derived from the visible result, so rows that were deleted or filtered out are never acted on.
  const selectedOrders = useMemo(() => result.rows.filter((order) => selectedIds.has(order.id)), [result.rows, selectedIds]);

  const toggle = useCallback((ids: string[], checked: boolean) => {
    setSelectedIds((previous) => {
      const next = new Set(previous);
      for (const id of ids) {
        if (checked) next.add(id);
        else next.delete(id);
      }
      return next;
    });
  }, []);

  /** none -> ascending -> descending -> none */
  const toggleSort = (field: SortField) => {
    const current = query.sort?.field === field ? query.sort : null;
    setParams({ sort: current?.desc ? null : `${field}:${current ? "desc" : "asc"}`, page: null });
  };

  return {
    ...result,
    query,
    setParams,
    isLoading,
    isError,
    refetch,
    toggleSort,
    clearFilters: () => setParams({ ...NO_FILTERS, range: "all", from: null, to: null }),
    isVisible: (order: Order) => queryOrders([order], query, labels).rows.length > 0,
    showOrder: (id: string) => setParams({ ...NO_FILTERS, range: "all", from: null, to: null, q: id }),
    selection: { ids: selectedIds, orders: selectedOrders, toggle, clear: () => setSelectedIds(new Set()) },
  };
}

export type OrdersTableState = ReturnType<typeof useOrdersTable>;
