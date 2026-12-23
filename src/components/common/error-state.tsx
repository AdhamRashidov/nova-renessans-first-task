"use client";

import { TriangleAlert } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/custom/button";

export function ErrorState({ onRetry }: { onRetry: () => void }) {
  const t = useTranslations("common");
  return (
    <div role="alert" className="grid min-h-80 place-content-center justify-items-center gap-4 text-center">
      <TriangleAlert className="size-9 text-danger" />
      <p className="text-lg font-medium">{t("error")}</p>
      <Button variant="outline" onClick={onRetry}>
        {t("retry")}
      </Button>
    </div>
  );
}
