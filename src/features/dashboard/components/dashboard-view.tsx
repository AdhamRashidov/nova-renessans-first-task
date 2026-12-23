"use client";

import { Database, ShoppingCart } from "lucide-react";
import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";
import { PeopleIcon, PulseIcon } from "@/assets/icons";
import { DateRangePicker } from "@/components/common/date-range-picker";
import { ErrorState } from "@/components/common/error-state";
import { PageHeader } from "@/components/common/page-header";
import { StatCard } from "@/components/common/stat-card";
import { Skeleton } from "@/components/ui/skeleton";
import { useSession } from "@/features/auth/session-provider";
import { useDayRange } from "@/hooks/use-day-range";
import { DEFAULT_RANGE } from "@/utils/date";
import { formatMoney, formatNumber } from "@/utils/format";
import { useDashboard } from "../useDashboard";
import { RecentOrders } from "./recent-orders";
import { RevenueOverview } from "./revenue-overview";
import { TopServices } from "./top-services";

const OrdersByStatus = dynamic(() => import("./orders-by-status").then((module) => module.OrdersByStatus), {
  ssr: false,
  loading: () => <Skeleton className="h-full min-h-[321px] rounded-[10px]" />,
});

const STATS = [
  { key: "orders", label: "totalOrders", icon: ShoppingCart, tone: "blue", format: formatNumber },
  { key: "clients", label: "totalClients", icon: PeopleIcon, tone: "blue", format: formatNumber },
  { key: "revenue", label: "totalRevenue", icon: Database, tone: "green", format: formatMoney },
  { key: "pending", label: "pendingOrders", icon: PulseIcon, tone: "red", format: formatNumber },
] as const;

export function DashboardView() {
  const t = useTranslations("dashboard");
  const user = useSession();
  const [selected, setRange] = useDayRange();
  const range = selected ?? DEFAULT_RANGE;
  const { data, isError, refetch } = useDashboard(range);

  if (isError) return <ErrorState onRetry={refetch} />;

  return (
    <>
      <PageHeader title={t("title")} subtitle={`${t("welcome", { name: user.name })} 👋`}>
        <DateRangePicker value={range} onChange={setRange} />
      </PageHeader>

      <div className="grid gap-[14px] sm:grid-cols-2 xl:grid-cols-4">
        {STATS.map(({ key, label, ...stat }) => (
          <StatCard key={key} label={t(label)} metric={data?.metrics[key]} {...stat} />
        ))}
      </div>

      <div className="mt-[26px] grid gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <RevenueOverview data={data} range={range} onRangeChange={setRange} />
        <OrdersByStatus data={data?.statuses} range={range} />
      </div>

      <div className="mt-5 grid gap-[22px] xl:grid-cols-[minmax(0,1.12fr)_minmax(0,1fr)]">
        <RecentOrders orders={data?.recentOrders} range={range} />
        <TopServices services={data?.services} />
      </div>
    </>
  );
}
