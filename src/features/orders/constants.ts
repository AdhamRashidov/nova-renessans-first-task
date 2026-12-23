import { Globe, Mail, ShieldCheck } from "lucide-react";
import { DashboardIcon, DigitalProductIcon } from "@/assets/icons";
import type { IconType } from "@/types/types";
import type { ServiceKey } from "./schema.orders";

export const SERVICE_ICONS: Record<ServiceKey, IconType> = {
  domain: Globe,
  hosting: DashboardIcon,
  digital: DigitalProductIcon,
  email: Mail,
  ssl: ShieldCheck,
};
