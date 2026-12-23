"use client";

import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";
import { AnimatedNumber } from "@/components/common/animated-number";
import { Delta } from "@/components/common/delta";
import { Panel } from "@/components/common/panel";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import type { DayRange } from "@/types/types";
import { daysInRange, lastDays } from "@/utils/date";
import { formatMoney } from "@/utils/format";
import type { DashboardData } from "../types";

const ChartSkeleton = () => <Skeleton className="size-full" />;
const RevenueChart = dynamic(() => import("./revenue-chart").then((module) => module.RevenueChart), {
  ssr: false,
  loading: ChartSkeleton,
});

const PERIODS = { weekly: 7, monthly: 30, yearly: 365 } as const;
type Period = keyof typeof PERIODS;
const PERIOD_KEYS = Object.keys(PERIODS) as Period[];

interface RevenueOverviewProps {
  data?: DashboardData;
  range: DayRange;
  onRangeChange: (range: DayRange) => void;
}

/** The period is derived from the page range, so the cards, the chart and the calendar always agree. */
export function RevenueOverview({ data, range, onRangeChange }: RevenueOverviewProps) {
  const t = useTranslations("dashboard");
  const days = daysInRange(range);
  const period = PERIOD_KEYS.find((key) => PERIODS[key] === days);

  return (
    <Panel
      title={t("revenueOverview")}
      className="min-h-[321px]"
      action={
        <Select value={period ?? ""} onValueChange={(next) => onRangeChange(lastDays(range.to, PERIODS[next as Period]))}>
          <SelectTrigger
            aria-label={t("period")}
            className="mt-1 -mr-1 min-w-[108px] border-border bg-card px-[13px] text-[14px] font-medium text-foreground [&_svg]:text-foreground! [&_svg]:opacity-100 data-[placeholder]:text-foreground data-[size=default]:h-[34px]"
          >
            <SelectValue placeholder={t("custom")} />
          </SelectTrigger>
          <SelectContent position="popper" align="end">
            {PERIOD_KEYS.map((key) => (
              <SelectItem key={key} value={key}>
                {t(key)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      }
    >
      <div className="-mt-2 flex min-h-[46px] flex-wrap items-center gap-x-[21px] px-[22px]">
        {data ? (
          <>
            <p className="text-[30px] leading-10 font-semibold">
              <AnimatedNumber value={data.metrics.revenue.value} format={formatMoney} />
            </p>
            <Delta value={data.metrics.revenue.delta} />
          </>
        ) : (
          <Skeleton className="h-8 w-60" />
        )}
      </div>
      <div className="mt-2 h-[218px] flex-1 pr-3 pb-3 pl-4">
        {data ? <RevenueChart points={data.revenue} /> : <ChartSkeleton />}
      </div>
    </Panel>
  );
}
