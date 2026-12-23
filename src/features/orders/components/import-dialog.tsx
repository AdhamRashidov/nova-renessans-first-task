"use client";

import { CircleCheck, FileUp, TriangleAlert } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState, type DragEvent } from "react";
import { Button } from "@/custom/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/custom/dialog";
import { cn } from "@/lib/utils";
import { downloadTemplate, MAX_FILE_SIZE, readOrdersCsv, type ImportResult } from "../orders.file";
import { useImportOrders } from "../useOrders";
import type { OverlayProps } from "./overlay-props";

const MAX_ISSUES = 5;

type State = { name: string; error: string } | { name: string; error?: undefined; result: Extract<ImportResult, { ok: true }> };

export function ImportDialog(overlay: OverlayProps) {
  const t = useTranslations();
  const importOrders = useImportOrders();
  const [state, setState] = useState<State | null>(null);
  const [dragging, setDragging] = useState(false);
  const result = state && state.error === undefined ? state.result : null;

  const read = async (file: File | undefined) => {
    if (!file) return;
    const fail = (error: string) => setState({ name: file.name, error });
    if (!file.name.toLowerCase().endsWith(".csv")) return fail(t("importer.notCsv"));
    if (file.size > MAX_FILE_SIZE) return fail(t("importer.tooLarge"));

    const parsed = readOrdersCsv(await file.text());
    if (parsed.ok) setState({ name: file.name, result: parsed });
    else if (parsed.error === "badColumns") fail(t("importer.badColumns", { columns: parsed.columns }));
    else fail(t(`importer.${parsed.error}`));
  };

  const onDrop = (event: DragEvent) => {
    event.preventDefault();
    setDragging(false);
    void read(event.dataTransfer.files[0]);
  };

  return (
    <Dialog {...overlay}>
      <DialogContent className="bg-popover">
        <DialogHeader>
          <DialogTitle className="text-xl">{t("importer.title")}</DialogTitle>
          <DialogDescription>{t("importer.hint")}</DialogDescription>
        </DialogHeader>

        <label
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          className={cn(
            "grid cursor-pointer justify-items-center gap-1 rounded-lg border-2 border-dashed p-7 text-center transition-colors hover:border-ring focus-within:border-ring",
            dragging && "border-ring bg-primary-soft",
          )}
        >
          <input
            type="file"
            accept=".csv,text/csv"
            className="sr-only"
            onChange={(event) => {
              void read(event.target.files?.[0]);
              event.target.value = "";
            }}
          />
          <FileUp className="mb-2 size-8 text-link" strokeWidth={1.5} />
          <span className="max-w-full font-medium break-all">{state?.name ?? t("importer.drop")}</span>
          <span className="text-sm text-muted-foreground">{t("importer.limit")}</span>
        </label>

        <div aria-live="polite" className="grid gap-2 text-sm empty:hidden">
          {state?.error && (
            <p className="flex gap-2 text-danger">
              <TriangleAlert className="size-5 shrink-0" />
              {state.error}
            </p>
          )}
          {result && result.drafts.length > 0 && (
            <p className="flex gap-2 text-success-text">
              <CircleCheck className="size-5 shrink-0" />
              {t("importer.ready", { count: result.drafts.length })}
            </p>
          )}
          {result && result.issues.length > 0 && (
            <div className="flex gap-2 text-warning-text">
              <TriangleAlert className="size-5 shrink-0" />
              <div>
                <p>{t("importer.skipped", { count: result.issues.length })}</p>
                <ul className="mt-1 text-muted-foreground">
                  {result.issues.slice(0, MAX_ISSUES).map(({ row, field }) => (
                    <li key={row}>{t("importer.row", { row, field: t(`orders.columns.${field}`) })}</li>
                  ))}
                  {result.issues.length > MAX_ISSUES && <li>…</li>}
                </ul>
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="sm:justify-between">
          <Button variant="link" size="inline" className="text-sm" onClick={downloadTemplate}>
            {t("importer.template")}
          </Button>
          <Button
            disabled={!result?.drafts.length}
            onClick={() => {
              if (!result) return;
              importOrders.mutate(result.drafts);
              overlay.onOpenChange(false);
            }}
          >
            {t("importer.submit")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
