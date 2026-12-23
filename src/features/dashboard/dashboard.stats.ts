import { compareOrders } from "@/features/orders/orders.query";
import { SERVICES, type Order, type OrderStatus } from "@/features/orders/schema.orders";
import type { DayRange } from "@/types/types";
import { daysInRange, isInRange, previousRange, shiftDay } from "@/utils/date";
import type { DailyMetrics, DashboardData, Metric, MetricKey, RevenuePoint, Share } from "./types";

const RECENT_ORDERS = 5;
const MAX_CHART_POINTS = 60;
const DONUT_ORDER: OrderStatus[] = ["active", "pending", "cancelled", "fraud"];

/** Money counts once it is paid and the order is neither cancelled nor fraud. */
const revenueOf = (order: Order) =>
  order.payment !== "unpaid" && (order.status === "active" || order.status === "pending") ? order.amount : 0;

/** Platform totals plus the orders managed in the app. */
function summarize(metrics: DailyMetrics, orders: Order[], range: DayRange) {
  const offset = daysInRange({ from: metrics.start, to: range.from }) - 1;
  const size = daysInRange(range);
  const own = orders.filter((order) => isInRange(order.date, range));

  const total = (column: string) => {
    const index = metrics.columns.indexOf(column);
    let sum = 0;
    for (let i = Math.max(0, offset); i < offset + size && i < metrics.rows.length; i++) sum += metrics.rows[i][index];
    return sum;
  };

  return {
    offset,
    size,
    own,
    total,
    values: {
      orders: total("orders") + own.length,
      clients: total("clients") + new Set(own.map((order) => order.customerName)).size,
      revenue: total("revenue") + own.reduce((sum, order) => sum + revenueOf(order), 0),
      pending: total("pending") + own.filter((order) => order.status === "pending").length,
    } satisfies Record<MetricKey, number>,
  };
}

/** Running net revenue (refunds pull it down), thinned out for long ranges. */
function revenueSeries({ offset, size, own }: ReturnType<typeof summarize>, metrics: DailyMetrics, range: DayRange) {
  const column = metrics.columns.indexOf("revenue");
  const byDay = new Map<string, number>();
  for (const order of own) byDay.set(order.date, (byDay.get(order.date) ?? 0) + revenueOf(order));

  const step = Math.ceil(size / MAX_CHART_POINTS);
  const points: RevenuePoint[] = [];
  let value = 0;
  for (let i = 0; i < size; i++) {
    const day = shiftDay(range.from, i);
    value += (metrics.rows[offset + i]?.[column] ?? 0) + (byDay.get(day) ?? 0);
    if ((size - 1 - i) % step === 0) points.push({ day, value });
  }
  return points;
}

const toShares = <K extends string>(items: { key: K; count: number }[]): Share<K>[] => {
  const total = items.reduce((sum, item) => sum + item.count, 0);
  return items.map((item) => ({ ...item, percent: total ? (item.count / total) * 100 : 0 }));
};

export function buildDashboard(metrics: DailyMetrics, orders: Order[], range: DayRange): DashboardData {
  const current = summarize(metrics, orders, range);
  const previous = summarize(metrics, orders, previousRange(range));

  const compare = (key: MetricKey): Metric => {
    const value = current.values[key];
    const before = previous.values[key];
    const comparable = previous.offset >= 0 && before > 0;
    return { value, delta: comparable ? ((value - before) / before) * 100 : null };
  };

  return {
    metrics: {
      orders: compare("orders"),
      clients: compare("clients"),
      revenue: compare("revenue"),
      pending: compare("pending"),
    },
    revenue: revenueSeries(current, metrics, range),
    statuses: {
      total: current.own.length,
      items: toShares(
        DONUT_ORDER.map((key) => ({ key, count: current.own.filter((order) => order.status === key).length })),
      ),
    },
    services: toShares(
      SERVICES.map((key) => ({
        key,
        count: current.total(key) + current.own.filter((order) => order.service === key).length,
      })),
    ).sort((a, b) => b.count - a.count),
    recentOrders: [...current.own].sort((a, b) => compareOrders(a, b, null)).slice(0, RECENT_ORDERS),
  };
}
