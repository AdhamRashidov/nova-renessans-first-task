"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { Logo } from "@/assets/icons";
import { cn } from "@/lib/utils";
import { NAVIGATION } from "@/routes/navigation";
import { PATHS } from "@/routes/paths";
import { ProfileMenu } from "./profile-menu";

export function Brand() {
  const t = useTranslations("nav");
  return (
    <Link href={PATHS.DASHBOARD} className="flex items-center gap-3 rounded-md">
      <Logo className="size-[38px] shrink-0" />
      <span className="min-w-0">
        <span className="block truncate text-[18px] leading-[22px] font-semibold">Sadax Host</span>
        <span className="block truncate text-[13.5px] leading-[19px] text-muted-foreground">{t("tagline")}</span>
      </span>
    </Link>
  );
}

export function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const t = useTranslations("nav");
  const pathname = usePathname();

  return (
    <div className="flex h-full flex-col bg-sidebar">
      <div className="flex h-[85px] shrink-0 items-start border-b border-sidebar-border px-[19px] pt-[17px]">
        <Brand />
      </div>
      <nav aria-label={t("label")} className="flex-1 overflow-y-auto px-6 py-9">
        <ul className="grid gap-[3px]">
          {NAVIGATION.map(({ id, path, icon: Icon }) => {
            const active = pathname === path || pathname.startsWith(`${path}/`);
            return (
              <li key={id}>
                <Link
                  href={path}
                  // The two real pages are prefetched completely, so opening them needs no server round trip.
                  prefetch={id === "dashboard" || id === "orders" ? true : undefined}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex h-[38px] items-center gap-2 rounded-md px-[15px] text-[15.5px] font-medium transition-colors duration-150",
                    active ? "bg-sidebar-active font-semibold" : "hover:bg-sidebar-active/60",
                  )}
                >
                  <Icon className="size-[21px] shrink-0" strokeWidth={1.7} />
                  <span className="truncate">{t(id)}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <ProfileMenu />
    </div>
  );
}
