import { useTranslations } from "next-intl";
import { Badge } from "@/custom/badge";
import type { OrderStatus } from "@/features/orders/schema.orders";

export function StatusBadge({ status, size }: { status: OrderStatus; size?: "default" | "sm" }) {
  const t = useTranslations("status");
  return (
    <Badge variant={status} size={size}>
      {t(status)}
    </Badge>
  );
}
