"use client";

import { queryOptions } from "@tanstack/react-query";
import { useMemo } from "react";
import { useOrders } from "@/features/orders/useOrders";
import { useClientQuery } from "@/hooks/use-client-query";
import type { DayRange } from "@/types/types";
import { DashboardService } from "./dashboard.service";
import { buildDashboard } from "./dashboard.stats";

export const metricsQuery = queryOptions({ queryKey: ["daily-metrics"], queryFn: DashboardService.getDailyMetrics });

export function useDashboard(range: DayRange) {
  const orders = useOrders();
  const metrics = useClientQuery(metricsQuery);

  const data = useMemo(
    () => (orders.data && metrics.data ? buildDashboard(metrics.data, orders.data, range) : undefined),
    [orders.data, metrics.data, range],
  );

  return {
    data,
    isError: orders.isError || metrics.isError,
    refetch: () => Promise.all([orders.refetch(), metrics.refetch()]),
  };
}
