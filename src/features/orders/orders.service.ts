import { localOrdersRepository, type OrdersRepository } from "./orders.repository";
import type { Order, OrderStatus, OrderValues } from "./schema.orders";

export type OrderDraft = OrderValues & { id?: string };

const createId = (taken: Set<string>) => {
  let id: string;
  do id = `2012${String(Math.floor(Math.random() * 1_000_000)).padStart(6, "0")}`;
  while (taken.has(id));
  taken.add(id);
  return id;
};

/** Every write reads the latest list first and resolves with the new one. */
export const createOrdersService = (repository: OrdersRepository) => {
  const write = async (change: (orders: Order[]) => Order[]) => {
    const next = change(await repository.load());
    await repository.save(next);
    return next;
  };

  return {
    getOrders: repository.load,

    createOrder: (values: OrderValues) =>
      write((orders) => [
        { ...values, id: createId(new Set(orders.map((order) => order.id))), createdAt: new Date().toISOString() },
        ...orders,
      ]),

    updateOrder: ({ id, values }: { id: string; values: OrderValues }) =>
      write((orders) => orders.map((order) => (order.id === id ? { ...order, ...values } : order))),

    setStatus: ({ ids, status }: { ids: string[]; status: OrderStatus }) =>
      write((orders) => orders.map((order) => (ids.includes(order.id) ? { ...order, status } : order))),

    deleteOrders: (ids: string[]) => write((orders) => orders.filter((order) => !ids.includes(order.id))),

    restoreOrders: (removed: Order[]) =>
      write((orders) => {
        const existing = new Set(orders.map((order) => order.id));
        return [...orders, ...removed.filter((order) => !existing.has(order.id))];
      }),

    /** Known IDs are updated, everything else is added. */
    importOrders: (drafts: OrderDraft[]) =>
      write((orders) => {
        const byId = new Map(orders.map((order) => [order.id, order]));
        const taken = new Set([...byId.keys(), ...drafts.flatMap((draft) => draft.id ?? [])]);
        const now = new Date().toISOString();
        for (const draft of drafts) {
          const id = draft.id || createId(taken);
          byId.set(id, { ...draft, id, createdAt: byId.get(id)?.createdAt ?? now });
        }
        return [...byId.values()];
      }),
  };
};

export const OrdersService = createOrdersService(localOrdersRepository);
