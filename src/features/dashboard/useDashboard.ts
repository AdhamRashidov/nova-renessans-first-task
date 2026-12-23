"use client";

import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { useOrders } from "@/features/orders/useOrders";
import type { DayRange } from "@/types/types";
import { DashboardService } from "./dashboard.service";
import { buildDashboard } from "./dashboard.stats";

export function useDashboard(range: DayRange) {
  const orders = useOrders();
  const metrics = useQuery({ queryKey: ["daily-metrics"], queryFn: DashboardService.getDailyMetrics });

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
