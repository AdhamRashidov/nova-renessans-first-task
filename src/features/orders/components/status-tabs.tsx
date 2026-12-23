import { useTranslations } from "next-intl";
import { Badge } from "@/custom/badge";
import { cn } from "@/lib/utils";
import { STATUS_TABS, type StatusTab } from "../orders.query";

interface StatusTabsProps {
  value: StatusTab;
  /** Undefined while loading. */
  counts?: Record<StatusTab, number>;
  onChange: (tab: StatusTab) => void;
}

export function StatusTabs({ value, counts, onChange }: StatusTabsProps) {
  const t = useTranslations("orders");
  return (
    <div role="group" aria-label={t("tabsLabel")} className="-ml-1 flex gap-1 overflow-x-auto overflow-y-hidden border-b [scrollbar-width:none]">
      {STATUS_TABS.map((tab) => {
        const active = tab === value;
        return (
          <button
            key={tab}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(tab)}
            className={cn(
              "relative flex h-[46px] shrink-0 items-center gap-2 rounded-t-md px-2 pb-1.5 text-[15.7px] font-medium outline-none transition-colors focus-visible:bg-accent",
              "after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:origin-left after:scale-x-0 after:bg-primary after:transition-transform after:duration-200",
              active ? "text-link after:scale-x-100" : "hover:text-link",
            )}
          >
            {t(`tabs.${tab}`)}
            <Badge variant={active ? "primary" : "muted"} size="count">
              {counts ? String(counts[tab]).padStart(2, "0") : "·"}
            </Badge>
          </button>
        );
      })}
    </div>
  );
}
