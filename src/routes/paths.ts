export const PATHS = {
  LOGIN: "/login",
  DASHBOARD: "/dashboard",
  ORDERS: "/orders",
  SECTION: (id: string) => `/${id}`,
} as const;
