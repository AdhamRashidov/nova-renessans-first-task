"use client";

import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useEffect } from "react";
import { toast } from "sonner";
import { useClientQuery } from "@/hooks/use-client-query";
import { ORDERS_STORAGE_KEY } from "./orders.repository";
import { OrdersService } from "./orders.service";
import type { Order } from "./schema.orders";

export const ORDERS_KEY = ["orders"] as const;
export const ordersQuery = queryOptions({ queryKey: ORDERS_KEY, queryFn: OrdersService.getOrders });

export function useOrders() {
  const queryClient = useQueryClient();

  // Keeps other open tabs in sync.
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === ORDERS_STORAGE_KEY) queryClient.invalidateQueries({ queryKey: ORDERS_KEY });
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [queryClient]);

  return useClientQuery(ordersQuery);
}

/** Shared behaviour of all order mutations: refresh the cache at once, report the result. */
function useOrdersMutation<Variables>(
  mutationFn: (variables: Variables) => Promise<Order[]>,
  onDone: (variables: Variables, orders: Order[], previous: Order[]) => void,
) {
  const queryClient = useQueryClient();
  const t = useTranslations("common");

  return useMutation({
    mutationFn,
    scope: { id: "orders" },
    onSuccess: (orders, variables) => {
      const previous = queryClient.getQueryData<Order[]>(ORDERS_KEY) ?? [];
      queryClient.setQueryData(ORDERS_KEY, orders);
      onDone(variables, orders, previous);
    },
    onError: () => toast.error(t("error")),
  });
}

export function useCreateOrder(onCreated: (order: Order) => void) {
  return useOrdersMutation(OrdersService.createOrder, (_, [created]) => onCreated(created));
}

export function useUpdateOrder() {
  const t = useTranslations("orders.toast");
  return useOrdersMutation(OrdersService.updateOrder, ({ id }) => toast.success(t("updated", { id })));
}

export function useSetOrdersStatus() {
  const t = useTranslations("orders.toast");
  return useOrdersMutation(OrdersService.setStatus, ({ ids }) => toast.success(t("statusChanged", { count: ids.length })));
}

export function useDeleteOrders() {
  const t = useTranslations("orders.toast");
  const restore = useOrdersMutation(OrdersService.restoreOrders, () => toast.success(t("restored")));

  return useOrdersMutation(OrdersService.deleteOrders, (ids, _, previous) => {
    const removed = previous.filter((order) => ids.includes(order.id));
    toast.success(t("deleted", { count: removed.length }), {
      action: { label: t("undo"), onClick: () => restore.mutate(removed) },
    });
  });
}

export function useImportOrders() {
  const t = useTranslations("orders.toast");
  return useOrdersMutation(OrdersService.importOrders, (drafts) => toast.success(t("imported", { count: drafts.length })));
}
