"use client";

import { RefreshCw, Trash2, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { ExportIcon } from "@/assets/icons";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Button } from "@/custom/button";
import { ORDER_STATUSES, type OrderStatus } from "../schema.orders";

interface SelectionBarProps {
  count: number;
  onStatus: (status: OrderStatus) => void;
  onExport: () => void;
  onDelete: () => void;
  onClear: () => void;
}

export function SelectionBar({ count, onStatus, onExport, onDelete, onClear }: SelectionBarProps) {
  const t = useTranslations();
  if (!count) return null;

  return (
    <>
      {/* Lets the page scroll far enough to keep the pagination reachable below the bar. */}
      <div aria-hidden className="h-16" />
      <div className="pointer-events-none fixed inset-x-0 bottom-5 z-30 flex justify-center px-4 lg:left-[234px]">
        <div
          role="toolbar"
          aria-label={t("orders.selected", { count })}
          className="pointer-events-auto flex animate-in items-center gap-1 rounded-xl border bg-popover p-1.5 pl-4 shadow-float duration-200 fade-in slide-in-from-bottom-3"
        >
          <span className="mr-2 text-sm font-medium whitespace-nowrap tabular">{t("orders.selected", { count })}</span>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" aria-label={t("orders.changeStatus")}>
                <RefreshCw />
                <span className="hidden sm:inline">{t("orders.changeStatus")}</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent side="top" align="center">
              {ORDER_STATUSES.map((status) => (
                <DropdownMenuItem key={status} onSelect={() => onStatus(status)}>
                  {t(`status.${status}`)}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <Button variant="ghost" size="sm" aria-label={t("orders.exportCsv")} onClick={onExport}>
            <ExportIcon />
            <span className="hidden sm:inline">{t("orders.exportCsv")}</span>
          </Button>
          <Button variant="ghost" size="sm" aria-label={t("common.delete")} className="text-danger hover:bg-danger-soft hover:text-danger" onClick={onDelete}>
            <Trash2 />
            <span className="hidden sm:inline">{t("common.delete")}</span>
          </Button>
          <Button variant="ghost" size="icon-sm" aria-label={t("orders.clearSelection")} onClick={onClear}>
            <X />
          </Button>
        </div>
      </div>
    </>
  );
}
