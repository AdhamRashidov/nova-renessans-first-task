"use client";

import { useLocale } from "next-intl";
import { useState } from "react";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartTooltip, type ChartConfig } from "@/components/ui/chart";
import { formatDay, formatShortDay } from "@/utils/date";
import { formatCompact, formatMoney } from "@/utils/format";
import type { RevenuePoint } from "../types";

const CONFIG = { value: { color: "var(--chart-area)" } } satisfies ChartConfig;
const X_LABELS = 7;

/** Evenly spaced days that always end with the last one: Mar 1, 5, 9 … 25, 30. */
function getTicks(points: RevenuePoint[]) {
  const last = points.length - 1;
  const step = Math.max(1, Math.round(last / X_LABELS));
  const ticks = points.filter((_, i) => i % step === 0 && last - i >= step).map(({ day }) => day);
  return last >= 0 ? [...ticks, points[last].day] : ticks;
}

/** Round steps (1, 2, 2.5 or 5 times a power of ten) with some room above the curve: 0, 5K … 30K. */
function getScale(points: RevenuePoint[]) {
  const values = points.map(({ value }) => value);
  const max = Math.max(...values, 0) * 1.05;
  const min = Math.min(...values, 0);
  const rough = Math.max(1, (max - min) / 6);
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = power * ([1, 2, 2.5, 5].find((factor) => factor * power >= rough) ?? 10);
  const start = Math.floor(min / step);
  const end = Math.max(start + 1, Math.ceil(max / step));
  return Array.from({ length: end - start + 1 }, (_, i) => (start + i) * step);
}

function RevenueTooltip({ active, payload }: { active?: boolean; payload?: readonly { payload?: RevenuePoint }[] }) {
  const locale = useLocale();
  const point = payload?.[0]?.payload;
  if (!active || !point) return null;
  return (
    <div className="rounded-md border bg-popover px-3 py-1.5 shadow-float">
      <p className="text-xs leading-[18px] text-muted-foreground">{formatDay(point.day, locale)}</p>
      <p className="text-sm font-semibold text-foreground tabular">{formatMoney(point.value)}</p>
    </div>
  );
}

export function RevenueChart({ points }: { points: RevenuePoint[] }) {
  const locale = useLocale();
  const scale = getScale(points);
  // recharts never returns to `defaultIndex` after a hover, so leaving the chart restarts its state (without animation).
  const [hover, setHover] = useState({ points, resets: 0 });
  if (hover.points !== points) setHover({ points, resets: 0 });

  return (
    <ChartContainer
      config={CONFIG}
      className="aspect-auto size-full text-[13px] [&_.recharts-tooltip-cursor]:opacity-0 hover:[&_.recharts-tooltip-cursor]:opacity-100 [&_.recharts-cartesian-axis-tick_text]:fill-foreground/80"
    >
      <AreaChart
        key={hover.resets}
        data={points}
        margin={{ top: 8, right: 18, bottom: 0, left: 0 }}
        accessibilityLayer
        onMouseLeave={() => setHover(({ resets }) => ({ points, resets: resets + 1 }))}
      >
        <defs>
          <linearGradient id="revenue-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-value)" stopOpacity={0.36} />
            <stop offset="100%" stopColor="var(--color-value)" stopOpacity={0.05} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke="var(--border)" />
        <XAxis
          dataKey="day"
          ticks={getTicks(points)}
          interval="preserveStartEnd"
          tickFormatter={(day: string) => formatShortDay(day, locale)}
          tickLine={false}
          axisLine={{ stroke: "var(--input)" }}
          tickMargin={9}
          height={30}
        />
        <YAxis tickFormatter={formatCompact} ticks={scale} domain={[scale[0], scale[scale.length - 1]]} interval={0} tickLine={false} axisLine={false} tickMargin={10} width={44} />
        {/* As in the design, the last day stays highlighted until another one is hovered. */}
        <ChartTooltip
          defaultIndex={points.length - 1}
          cursor={{ stroke: "var(--input)", strokeDasharray: "4 4" }}
          position={{ y: -12 }}
          content={<RevenueTooltip />}
          animationDuration={180}
        />
        <Area
          dataKey="value"
          type="monotone"
          stroke="var(--color-value)"
          strokeWidth={2.2}
          fill="url(#revenue-fill)"
          activeDot={{ r: 4, fill: "var(--card)", stroke: "var(--color-value)", strokeWidth: 2 }}
          isAnimationActive={hover.resets === 0}
          animationDuration={600}
        />
      </AreaChart>
    </ChartContainer>
  );
}
