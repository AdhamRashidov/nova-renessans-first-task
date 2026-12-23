import { cva, type VariantProps } from "class-variance-authority";
import { Skeleton } from "@/components/ui/skeleton";
import type { IconType } from "@/types/types";
import { AnimatedNumber } from "./animated-number";
import { Delta } from "./delta";

const iconBox = cva("grid size-[52px] shrink-0 place-items-center rounded-lg", {
  variants: {
    tone: {
      blue: "bg-info-soft text-primary dark:text-info-text",
      green: "bg-success-soft text-success",
      red: "bg-danger-soft text-danger",
    },
  },
});

interface StatCardProps extends Required<VariantProps<typeof iconBox>> {
  label: string;
  icon: IconType;
  format: (value: number) => string;
  /** Shows a skeleton while undefined. */
  metric?: { value: number; delta: number | null };
}

export function StatCard({ label, icon: Icon, tone, format, metric }: StatCardProps) {
  return (
    <article className="flex min-h-[137px] gap-[17px] rounded-lg border bg-card p-4 shadow-card transition-shadow duration-200 hover:shadow-float">
      <div className={iconBox({ tone })}>
        <Icon className="size-7" strokeWidth={1.8} />
      </div>
      <div className="min-w-0 pt-0.5">
        <h2 className="truncate text-[14.5px] leading-5 font-medium">{label}</h2>
        {metric ? (
          <>
            <p className="mt-1 text-[27.5px] leading-9 font-semibold">
              <AnimatedNumber value={metric.value} format={format} />
            </p>
            <Delta value={metric.delta} />
          </>
        ) : (
          <div className="mt-2.5 grid gap-2.5">
            <Skeleton className="h-6 w-28" />
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-3.5 w-32" />
          </div>
        )}
      </div>
    </article>
  );
}
