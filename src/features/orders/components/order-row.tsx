"use client";

import { Ellipsis, Eye, Pencil, RefreshCw, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { memo } from "react";
import { StatusBadge } from "@/components/common/status-badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { TableCell, TableRow } from "@/components/ui/table";
import { Button } from "@/custom/button";
import { Checkbox } from "@/custom/checkbox";
import { formatNumericDay } from "@/utils/date";
import { formatAmount } from "@/utils/format";
import { ORDER_STATUSES, type Order, type OrderStatus } from "../schema.orders";

export interface OrderRowActions {
  onView: (order: Order) => void;
  onEdit: (order: Order) => void;
  onDelete: (order: Order) => void;
  onStatus: (order: Order, status: OrderStatus) => void;
}

interface OrderRowProps extends OrderRowActions {
  order: Order;
  selected: boolean;
  onToggle: (ids: string[], checked: boolean) => void;
}

export const OrderRow = memo(function OrderRow({
  order,
  selected,
  onToggle,
  onView,
  onEdit,
  onDelete,
  onStatus,
}: OrderRowProps) {
  const t = useTranslations();

  return (
    <TableRow data-state={selected ? "selected" : undefined} className="h-[55px] data-[state=selected]:bg-primary-soft/50">
      <TableCell className="pl-[21px]">
        <Checkbox
          className="block translate-y-0!"
          aria-label={t("orders.selectRow", { id: order.id })}
          checked={selected}
          onCheckedChange={(checked) => onToggle([order.id], checked === true)}
        />
      </TableCell>
      <TableCell className="p-0">
        <Button variant="link" size="inline" className="text-[14.5px] tabular" onClick={() => onView(order)}>
          {order.id}
        </Button>
      </TableCell>
      <TableCell className="truncate py-0 pr-3 pl-0">{order.customerName}</TableCell>
      <TableCell className="truncate py-0 pr-3 pl-0">{t(`service.${order.service}`)}</TableCell>
      <TableCell className="p-0 tabular">{formatNumericDay(order.date)}</TableCell>
      <TableCell className="p-0 tabular">{formatAmount(order.amount)}</TableCell>
      <TableCell className="truncate py-0 pr-3 pl-0">{t(`payment.${order.payment}`)}</TableCell>
      <TableCell className="p-0">
        <StatusBadge status={order.status} />
      </TableCell>
      <TableCell className="p-0 pr-2 text-right">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              className="text-muted-foreground"
              aria-label={t("orders.rowActions", { id: order.id })}
            >
              <Ellipsis />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="min-w-44 shadow-float">
            <DropdownMenuItem onSelect={() => onView(order)}>
              <Eye />
              {t("orders.view")}
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => onEdit(order)}>
              <Pencil />
              {t("common.edit")}
            </DropdownMenuItem>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger className="gap-2 [&_svg]:size-4 [&_svg]:text-muted-foreground">
                <RefreshCw />
                {t("orders.changeStatus")}
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent>
                {ORDER_STATUSES.filter((status) => status !== order.status).map((status) => (
                  <DropdownMenuItem key={status} onSelect={() => onStatus(order, status)}>
                    {t(`status.${status}`)}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onSelect={() => onDelete(order)}>
              <Trash2 />
              {t("common.delete")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </TableCell>
    </TableRow>
  );
});
