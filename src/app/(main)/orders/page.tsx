import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { OrdersView } from "@/features/orders/components/orders-view";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("orders"))("title") };
}

export default function OrdersPage() {
  return <OrdersView />;
}
