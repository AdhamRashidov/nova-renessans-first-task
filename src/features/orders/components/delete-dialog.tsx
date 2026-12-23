"use client";

import { useTranslations } from "next-intl";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/custom/alert-dialog";
import { useDeleteOrders } from "../useOrders";
import type { OverlayProps } from "./overlay-props";

export function DeleteDialog({ ids, ...overlay }: OverlayProps & { ids: string[] }) {
  const t = useTranslations();
  const remove = useDeleteOrders();

  return (
    <AlertDialog {...overlay}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t("orders.deleteTitle", { count: ids.length })}</AlertDialogTitle>
          <AlertDialogDescription>{t("orders.deleteHint")}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={() => remove.mutate(ids)}>
            {t("common.delete")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
