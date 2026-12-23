import { z } from "zod";
import { orderSchema, type Order } from "./schema.orders";

/** Storage contract. Swapping localStorage for a real API only means a new implementation. */
export interface OrdersRepository {
  load: () => Promise<Order[]>;
  save: (orders: Order[]) => Promise<void>;
}

export const ORDERS_STORAGE_KEY = "sadax-host:orders:v1";

const readStored = (): Order[] | null => {
  try {
    const raw = localStorage.getItem(ORDERS_STORAGE_KEY);
    return raw ? z.array(orderSchema).parse(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
};

/** Starts from the JSON seed, then persists every change in the visitor's own browser. */
export const localOrdersRepository: OrdersRepository = {
  load: async () => readStored() ?? ((await import("@/data/orders.json")).default as Order[]),
  save: async (orders) => localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders)),
};
