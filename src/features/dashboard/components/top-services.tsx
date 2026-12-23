"use client";

import { useTranslations } from "next-intl";
import { Panel } from "@/components/common/panel";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/custom/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/custom/dialog";
import { SERVICE_ICONS } from "@/features/orders/constants";
import type { ServiceKey } from "@/features/orders/schema.orders";
import type { Share } from "../types";
import { formatPercent } from "@/utils/format";

const VISIBLE = 4;

function ServiceRow({ service: { key, count, percent } }: { service: Share<ServiceKey> }) {
  const t = useTranslations();
  const Icon = SERVICE_ICONS[key];
  const name = t(`service.${key}`);

  return (
    <li className="group flex gap-[17px]">
      <span className="mt-1 grid size-[39px] shrink-0 place-items-center rounded-lg bg-secondary text-foreground/85">
        <Icon className="size-[21px]" strokeWidth={1.7} />
      </span>
      <div className="flex h-[56.5px] min-w-0 flex-1 items-center gap-4 border-b group-last:border-0">
        <div className="w-[122px] shrink-0">
          <p className="truncate text-[15px] leading-[22px] font-medium">{name}</p>
          <p className="truncate text-[13.5px] leading-[21px] text-muted-foreground">
            {t("dashboard.ordersCount", { count })}
          </p>
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-right text-sm leading-[22px] text-muted-foreground tabular">{formatPercent(percent)}</p>
          <Progress
            value={percent}
            aria-label={name}
            className="my-[6.5px] bg-chart-track [&>div]:rounded-full [&>div]:bg-chart-bar [&>div]:duration-500"
          />
        </div>
      </div>
    </li>
  );
}

export function TopServices({ services }: { services?: Share<ServiceKey>[] }) {
  const t = useTranslations();

  return (
    <Panel
      title={t("dashboard.topServices")}
      className="min-h-[296px]"
      action={
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="link" size="inline" className="leading-6" disabled={!services}>
              {t("common.viewAll")}
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{t("dashboard.allServices")}</DialogTitle>
              <DialogDescription>{t("dashboard.allServicesHint")}</DialogDescription>
            </DialogHeader>
            <ul>
              {services?.map((service) => (
                <ServiceRow key={service.key} service={service} />
              ))}
            </ul>
          </DialogContent>
        </Dialog>
      }
    >
      <ul className="px-[22px] pt-3 pb-2">
        {services
          ? services.slice(0, VISIBLE).map((service) => <ServiceRow key={service.key} service={service} />)
          : Array.from({ length: VISIBLE }, (_, i) => <Skeleton key={i} className="mb-4 h-10" />)}
      </ul>
    </Panel>
  );
}
