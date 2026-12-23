"use client";

import { Pencil, Trash2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { StatusBadge } from "@/components/common/status-badge";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/custom/button";
import { formatDay } from "@/utils/date";
import { formatMoney } from "@/utils/format";
import type { Order } from "../schema.orders";
import type { OverlayProps } from "./overlay-props";

interface OrderDetailsProps extends OverlayProps {
  order: Order;
  onEdit: (order: Order) => void;
  onDelete: (order: Order) => void;
}

export function OrderDetails({ order, onEdit, onDelete, ...overlay }: OrderDetailsProps) {
  const t = useTranslations();
  const locale = useLocale();
  const fields: [label: Parameters<typeof t>[0], value: ReactNode][] = [
    ["orders.columns.customerName", order.customerName],
    ["orders.columns.service", t(`service.${order.service}`)],
    ["orders.columns.date", formatDay(order.date, locale)],
    ["orders.columns.amount", formatMoney(order.amount)],
    ["orders.columns.payment", t(`payment.${order.payment}`)],
    ["orders.columns.status", <StatusBadge key="status" status={order.status} size="sm" />],
  ];

  return (
    <Sheet {...overlay}>
      <SheetContent className="w-[min(400px,90vw)]">
        <SheetHeader className="border-b pb-4">
          <SheetTitle className="text-lg">{t("orders.detailsTitle")}</SheetTitle>
          <SheetDescription className="tabular">{t("orders.editHint", { id: order.id })}</SheetDescription>
        </SheetHeader>
        <dl className="px-4">
          {fields.map(([label, value]) => (
            <div key={label} className="flex min-h-12 items-center justify-between gap-4 border-b py-2 last:border-0">
              <dt className="text-sm text-muted-foreground">{t(label)}</dt>
              <dd className="min-w-0 text-right font-medium break-words">{value}</dd>
            </div>
          ))}
        </dl>
        <SheetFooter className="flex-row">
          <Button className="flex-1" onClick={() => onEdit(order)}>
            <Pencil className="size-4" />
            {t("common.edit")}
          </Button>
          <Button variant="outline" className="flex-1 text-danger" onClick={() => onDelete(order)}>
            <Trash2 className="size-4" />
            {t("common.delete")}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
