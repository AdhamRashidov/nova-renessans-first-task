import { Settings } from "lucide-react";
import {
  AddonsIcon,
  BillingIcon,
  ClientsIcon,
  DashboardIcon,
  OrdersIcon,
  ReportsIcon,
  SupportIcon,
  UtilitiesIcon,
} from "@/assets/icons";
import type { IconType } from "@/types/types";
import { PATHS } from "./paths";
import type { SectionId } from "./sections";

export interface NavItem {
  id: "dashboard" | "orders" | SectionId;
  path: string;
  icon: IconType;
}

/** Labels come from the `nav.<id>` translations. */
export const NAVIGATION: NavItem[] = [
  { id: "dashboard", path: PATHS.DASHBOARD, icon: DashboardIcon },
  { id: "clients", path: PATHS.SECTION("clients"), icon: ClientsIcon },
  { id: "orders", path: PATHS.ORDERS, icon: OrdersIcon },
  { id: "billing", path: PATHS.SECTION("billing"), icon: BillingIcon },
  { id: "reports", path: PATHS.SECTION("reports"), icon: ReportsIcon },
  { id: "utilities", path: PATHS.SECTION("utilities"), icon: UtilitiesIcon },
  { id: "addons", path: PATHS.SECTION("addons"), icon: AddonsIcon },
  { id: "settings", path: PATHS.SECTION("settings"), icon: Settings },
  { id: "support", path: PATHS.SECTION("support"), icon: SupportIcon },
];
