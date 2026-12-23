import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { formatDelta } from "@/utils/format";

/** ↗ +12.5% / vs. previous period */
export function Delta({ value, className }: { value: number | null; className?: string }) {
  const t = useTranslations("common");
  const falling = value !== null && value < 0;
  const Icon = falling ? ArrowDownRight : ArrowUpRight;

  return (
    <div className={className}>
      <p className={cn("flex h-[22px] items-center gap-1 text-[15.5px] font-medium", falling ? "text-danger" : "text-success")}>
        {value === null ? (
          <span className="text-muted-foreground">—</span>
        ) : (
          <>
            <Icon className="size-[18px]" strokeWidth={2} />
            {formatDelta(value)}
          </>
        )}
      </p>
      <p className="text-[14px] leading-5 text-muted-foreground">{t("previousPeriod")}</p>
    </div>
  );
}
