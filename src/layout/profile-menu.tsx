"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { flushSync } from "react-dom";
import { LogoutIcon } from "@/assets/icons";
import avatar from "@/assets/images/avatar.jpg";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/custom/button";
import { useSession } from "@/features/auth/session-provider";
import { useLogout } from "@/features/auth/useAuth";
import { LOCALE_LABELS, LOCALES } from "@/i18n/config";
import { useLocaleSwitch } from "./use-locale-switch";

const THEMES = [
  { id: "light", icon: Sun },
  { id: "dark", icon: Moon },
  { id: "system", icon: Monitor },
] as const;

const keepOpen = (event: Event) => event.preventDefault();

export function ProfileMenu() {
  const t = useTranslations("profile");
  const user = useSession();
  const { theme, setTheme } = useTheme();
  const { locale, change } = useLocaleSwitch();
  const logout = useLogout();

  const changeTheme = (next: string) => {
    if (!document.startViewTransition) return setTheme(next);
    document.startViewTransition(() => flushSync(() => setTheme(next)));
  };

  return (
    <div className="flex h-[75px] shrink-0 items-center justify-between gap-2 border-t border-sidebar-border pr-[19px] pl-5">
      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label={t("open")}
          className="flex min-w-0 items-center gap-2 rounded-md px-2 py-1.5 text-left outline-none transition-colors hover:bg-sidebar-active/60 focus-visible:ring-[3px] focus-visible:ring-ring/40 data-[state=open]:bg-sidebar-active"
        >
          <Image src={avatar} alt="" width={35} height={35} className="size-[35px] shrink-0 rounded-full" />
          <span className="min-w-0">
            <span className="block truncate text-[15px] leading-5 font-medium">{user.name}</span>
            <span className="block text-xs leading-4 text-muted-foreground">{t(user.role)}</span>
          </span>
        </DropdownMenuTrigger>
        <DropdownMenuContent side="top" align="start" sideOffset={10} className="w-56 shadow-float">
          <DropdownMenuLabel>
            <span className="block truncate">{user.name}</span>
            <span className="block truncate text-xs font-normal text-muted-foreground">{user.email}</span>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">{t("theme")}</DropdownMenuLabel>
          <DropdownMenuRadioGroup value={theme} onValueChange={changeTheme}>
            {THEMES.map(({ id, icon: Icon }) => (
              <DropdownMenuRadioItem key={id} value={id} onSelect={keepOpen}>
                <Icon />
                {t(id)}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
          <DropdownMenuSeparator />
          <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">{t("language")}</DropdownMenuLabel>
          <DropdownMenuRadioGroup value={locale} onValueChange={change}>
            {LOCALES.map((item) => (
              <DropdownMenuRadioItem key={item} value={item} onSelect={keepOpen}>
                {LOCALE_LABELS[item]}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" onSelect={() => logout.mutate()}>
            <LogoutIcon />
            {t("logout")}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <Button
        variant="ghost"
        size="icon"
        aria-label={t("logout")}
        title={t("logout")}
        disabled={logout.isPending}
        onClick={() => logout.mutate()}
      >
        <LogoutIcon />
      </Button>
    </div>
  );
}
