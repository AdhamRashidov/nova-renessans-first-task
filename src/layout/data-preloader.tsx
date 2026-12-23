"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { metricsQuery } from "@/features/dashboard/useDashboard";
import { ordersQuery } from "@/features/orders/useOrders";

/** Loads the data of both pages in the background, so switching between them does not wait for the network. */
export function DataPreloader() {
  const queryClient = useQueryClient();

  useEffect(() => {
    void queryClient.prefetchQuery(ordersQuery);
    void queryClient.prefetchQuery(metricsQuery);
  }, [queryClient]);

  return null;
}
