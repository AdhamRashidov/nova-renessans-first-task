import type { Order, OrderStatus, ServiceKey } from "@/features/orders/schema.orders";

export type MetricKey = "orders" | "clients" | "revenue" | "pending";

/** `daily-metrics.json`: one row of integers per calendar day, starting from `start`. */
export interface DailyMetrics {
  start: string;
  columns: string[];
  rows: number[][];
}
export interface Metric {
  value: number;
  /** Change against the previous period of the same length, in percent. `null` if there is nothing to compare with. */
  delta: number | null;
}
export interface RevenuePoint {
  day: string;
  value: number;
}
export interface Share<K extends string> {
  key: K;
  count: number;
  percent: number;
}
export interface DashboardData {
  metrics: Record<MetricKey, Metric>;
  revenue: RevenuePoint[];
  statuses: { total: number; items: Share<OrderStatus>[] };
  services: Share<ServiceKey>[];
  recentOrders: Order[];
}
