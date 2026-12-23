import type { OrderStatus } from "@/features/orders/schema.orders";
import { rangeToParams } from "@/hooks/use-day-range";
import { PATHS } from "@/routes/paths";
import type { DayRange } from "@/types/types";

/** Orders page with the same period, optionally on a status tab. */
export function ordersHref(range: DayRange, status?: OrderStatus) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries({ status, ...rangeToParams(range) })) if (value) params.set(key, value);
  return params.size ? `${PATHS.ORDERS}?${params}` : PATHS.ORDERS;
}
