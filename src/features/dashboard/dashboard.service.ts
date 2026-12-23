import type { DailyMetrics } from "./types";

export const DashboardService = {
  getDailyMetrics: async (): Promise<DailyMetrics> => (await import("@/data/daily-metrics.json")).default,
};
