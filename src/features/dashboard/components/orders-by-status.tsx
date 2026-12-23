"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Cell, Pie, PieChart } from "recharts";
import { AnimatedNumber } from "@/components/common/animated-number";
import { Panel } from "@/components/common/panel";
import { ChartContainer, type ChartConfig } from "@/components/ui/chart";
import { Skeleton } from "@/components/ui/skeleton";
import type { OrderStatus } from "@/features/orders/schema.orders";
import type { DayRange } from "@/types/types";
import { formatNumber, formatPercent } from "@/utils/format";
import type { DashboardData } from "../types";
import { ordersHref } from "../orders-href";

const COLORS: Record<OrderStatus, string> = {
  active: "var(--chart-active)",
  pending: "var(--chart-pending)",
  cancelled: "var(--chart-cancelled)",
  fraud: "var(--chart-fraud)",
};
const CONFIG = {} satisfies ChartConfig;
const EMPTY = [{ key: "empty", count: 1 }];

export function OrdersByStatus({ data, range }: { data?: DashboardData["statuses"]; range: DayRange }) {
  const t = useTranslations();
  const [active, setActive] = useState<OrderStatus | null>(null);
  const highlighted = data?.items.find(({ key }) => key === active);

  return (
    <Panel title={t("dashboard.ordersByStatus")} className="min-h-[321px]">
      <div className="flex flex-1 flex-wrap items-center justify-center gap-x-3.5 gap-y-6 px-4 pt-3 pb-7">
        {data ? (
          <>
            <div className="relative size-[156px] shrink-0">
              <ChartContainer config={CONFIG} className="aspect-square size-full">
                <PieChart>
                  <Pie
                    data={data.total ? data.items : EMPTY}
                    dataKey="count"
                    nameKey="key"
                    innerRadius={51}
                    outerRadius={77}
                    startAngle={90}
                    endAngle={-270}
                    stroke="var(--card)"
                    strokeWidth={2}
                    animationDuration={600}
                    onMouseEnter={(_, index) => data.total && setActive(data.items[index].key)}
                    onMouseLeave={() => setActive(null)}
                  >
                    {data.total ? (
                      data.items.map(({ key }) => (
                        <Cell
                          key={key}
                          fill={COLORS[key]}
                          fillOpacity={active && active !== key ? 0.3 : 1}
                          className="transition-[fill-opacity] duration-200"
                        />
                      ))
                    ) : (
                      <Cell fill="var(--chart-track)" />
                    )}
                  </Pie>
                </PieChart>
              </ChartContainer>
              <div className="pointer-events-none absolute inset-0 grid place-content-center text-center">
                <p className="text-2xl leading-7 font-semibold">
                  <AnimatedNumber value={highlighted?.count ?? data.total} format={formatNumber} />
                </p>
                <p className="max-w-[90px] truncate text-[14.5px]">
                  {highlighted ? t(`status.${highlighted.key}`) : t("dashboard.ordersUnit")}
                </p>
              </div>
            </div>
            <ul className="grid min-w-[172px] flex-1 gap-1">
              {data.items.map(({ key, count, percent }) => (
                <li key={key}>
                  <Link
                    href={ordersHref(range, key)}
                    onMouseEnter={() => setActive(key)}
                    onMouseLeave={() => setActive(null)}
                    onFocus={() => setActive(key)}
                    onBlur={() => setActive(null)}
                    className="flex h-[31px] items-center gap-2 rounded-sm px-1 text-[14.5px] transition-colors hover:bg-accent"
                  >
                    <span className="size-[13px] shrink-0 rounded-full" style={{ background: COLORS[key] }} />
                    <span className="truncate">{t(`status.${key}`)}</span>
                    <span className="ml-auto whitespace-nowrap text-foreground/80 tabular">
                      <b className="font-semibold text-foreground">{count}</b> ({formatPercent(percent)})
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <>
            <Skeleton className="size-[154px] rounded-full" />
            <div className="grid min-w-[172px] flex-1 gap-4">
              {["a", "b", "c", "d"].map((key) => (
                <Skeleton key={key} className="h-5" />
              ))}
            </div>
          </>
        )}
      </div>
    </Panel>
  );
}
