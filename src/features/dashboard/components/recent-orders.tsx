import Link from "next/link";
import { useTranslations } from "next-intl";
import { Panel } from "@/components/common/panel";
import { StatusBadge } from "@/components/common/status-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { Order } from "@/features/orders/schema.orders";
import { PATHS } from "@/routes/paths";
import type { DayRange } from "@/types/types";
import { formatAmount } from "@/utils/format";
import { ordersHref } from "../orders-href";

const COLUMNS = ["id", "customerName", "amount", "status"] as const;

export function RecentOrders({ orders, range }: { orders?: Order[]; range: DayRange }) {
  const t = useTranslations();

  return (
    <Panel
      title={t("dashboard.recentOrders")}
      className="min-h-[296px]"
      action={
        <Link href={ordersHref(range)} className="text-[15px] leading-6 font-medium text-link hover:underline">
          {t("common.viewAll")}
        </Link>
      }
    >
      <div className="px-3 pt-2 pb-3">
        <Table className="min-w-[480px] text-[14.5px]">
          <TableHeader className="[&_tr]:border-0">
            <TableRow className="bg-table-header hover:bg-table-header">
              {COLUMNS.map((column) => (
                <TableHead key={column} className="h-[34px] px-5 font-normal first:rounded-l-md last:rounded-r-md">
                  {t(`orders.columns.${column}`)}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders?.map((order) => (
              <TableRow key={order.id} className="h-[38.7px]">
                <TableCell className="px-5 py-0">
                  <Link
                    href={`${PATHS.ORDERS}?range=all&q=${order.id}`}
                    className="font-medium text-link tabular hover:underline"
                  >
                    {order.id}
                  </Link>
                </TableCell>
                <TableCell className="max-w-44 truncate px-5 py-0">{order.customerName}</TableCell>
                <TableCell className="px-5 py-0 tabular">{formatAmount(order.amount)}</TableCell>
                <TableCell className="px-5 py-0">
                  <StatusBadge status={order.status} size="sm" />
                </TableCell>
              </TableRow>
            ))}
            {!orders &&
              Array.from({ length: 5 }, (_, i) => (
                <TableRow key={i} className="h-[38.7px]">
                  <TableCell colSpan={COLUMNS.length} className="px-5 py-0">
                    <Skeleton className="h-5" />
                  </TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>
        {orders?.length === 0 && <p className="py-14 text-center text-muted-foreground">{t("dashboard.empty")}</p>}
      </div>
    </Panel>
  );
}
