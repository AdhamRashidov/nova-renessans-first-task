"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { ApiError } from "@/config/request";
import { PATHS } from "@/routes/paths";
import { AuthService } from "./auth.service";

export function useLogin(redirectTo: string) {
  const router = useRouter();
  const t = useTranslations();

  return useMutation({
    mutationFn: AuthService.login,
    onSuccess: ({ user }) => {
      router.replace(redirectTo);
      router.refresh();
      toast.success(t("auth.welcome", { name: user.name }));
    },
    onError: (error) => {
      const invalid = error instanceof ApiError && error.status === 401;
      toast.error(t(invalid ? "auth.invalidCredentials" : "common.error"));
    },
  });
}

export function useLogout() {
  const router = useRouter();
  const t = useTranslations("common");

  return useMutation({
    mutationFn: AuthService.logout,
    onSuccess: () => {
      router.replace(PATHS.LOGIN);
      router.refresh();
    },
    onError: () => toast.error(t("error")),
  });
}
