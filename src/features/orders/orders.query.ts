import { parseRange } from "@/hooks/use-day-range";
import type { DayRange } from "@/types/types";
import { isInRange } from "@/utils/date";
import {
  ORDER_STATUSES,
  PAYMENTS,
  SERVICES,
  type Order,
  type OrderStatus,
  type PaymentKey,
  type ServiceKey,
} from "./schema.orders";

export type StatusTab = "all" | OrderStatus;
export type SortField = "id" | "customerName" | "service" | "date" | "amount" | "payment" | "status";
export interface Sort {
  field: SortField;
  desc: boolean;
}
export interface OrdersQuery {
  status: StatusTab;
  search: string;
  range: DayRange | null;
  services: ServiceKey[];
  payments: PaymentKey[];
  min: number | null;
  max: number | null;
  sort: Sort | null;
  page: number;
  size: number;
}

export const PAGE_SIZES = [10, 20, 50];
export const STATUS_TABS: StatusTab[] = ["all", "active", "pending", "fraud", "cancelled"];
const SORT_FIELDS: SortField[] = ["id", "customerName", "service", "date", "amount", "payment", "status"];

type Params = { get: (key: string) => string | null };

const oneOf = <T extends string>(options: readonly T[], value: string | null) =>
  options.find((option) => option === value) ?? null;
const manyOf = <T extends string>(options: readonly T[], value: string | null) => {
  const picked = value?.split(",") ?? [];
  return options.filter((option) => picked.includes(option));
};
const toNumber = (value: string | null) => {
  const number = value ? Number(value) : NaN;
  return Number.isFinite(number) && number >= 0 ? number : null;
};

/** The URL is user input: anything invalid falls back to the default. */
export function parseOrdersQuery(params: Params): OrdersQuery {
  const [field, direction] = (params.get("sort") ?? "").split(":");
  const sortField = oneOf(SORT_FIELDS, field);
  const size = toNumber(params.get("size"));

  return {
    status: oneOf(STATUS_TABS, params.get("status")) ?? "all",
    search: params.get("q") ?? "",
    range: parseRange(params),
    services: manyOf(SERVICES, params.get("service")),
    payments: manyOf(PAYMENTS, params.get("payment")),
    min: toNumber(params.get("min")),
    max: toNumber(params.get("max")),
    sort: sortField && { field: sortField, desc: direction === "desc" },
    page: Math.max(1, Math.floor(toNumber(params.get("page")) ?? 1)),
    size: size && PAGE_SIZES.includes(size) ? size : PAGE_SIZES[0],
  };
}

export function compareOrders(a: Order, b: Order, sort: Sort | null) {
  if (!sort) return b.createdAt.localeCompare(a.createdAt);
  const left = a[sort.field];
  const right = b[sort.field];
  const result =
    typeof left === "number" && typeof right === "number" ? left - right : String(left).localeCompare(String(right));
  return sort.desc ? -result : result;
}

export type OrderLabels = (order: Order) => string;

/** Filter, count per tab, sort and paginate. `labels` makes translated names searchable. */
export function queryOrders(orders: Order[], query: OrdersQuery, labels: OrderLabels) {
  const words = query.search.trim().toLowerCase().split(/\s+/).filter(Boolean);

  const matched = orders.filter((order) => {
    if (query.range && !isInRange(order.date, query.range)) return false;
    if (query.services.length && !query.services.includes(order.service)) return false;
    if (query.payments.length && !query.payments.includes(order.payment)) return false;
    if (query.min !== null && order.amount < query.min) return false;
    if (query.max !== null && order.amount > query.max) return false;
    if (!words.length) return true;
    const text = `${order.id} ${order.customerName} ${labels(order)}`.toLowerCase();
    return words.every((word) => text.includes(word));
  });

  const counts = { all: matched.length } as Record<StatusTab, number>;
  for (const status of ORDER_STATUSES) counts[status] = 0;
  for (const order of matched) counts[order.status]++;

  const rows = (query.status === "all" ? matched : matched.filter((order) => order.status === query.status)).sort((a, b) =>
    compareOrders(a, b, query.sort),
  );
  const pages = Math.max(1, Math.ceil(rows.length / query.size));
  const page = Math.min(query.page, pages);
  const start = (page - 1) * query.size;

  return { rows, counts, page, pages, start, pageRows: rows.slice(start, start + query.size) };
}
