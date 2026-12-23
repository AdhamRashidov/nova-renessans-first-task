import { Braces, FileSpreadsheet, Upload } from "lucide-react";
import { useTranslations } from "next-intl";
import { ExportIcon } from "@/assets/icons";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/custom/button";

interface ExportMenuProps {
  disabled: boolean;
  onExport: (format: "csv" | "json") => void;
  onImport: () => void;
}

export function ExportMenu({ disabled, onExport, onImport }: ExportMenuProps) {
  const t = useTranslations("orders");
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="lg">
          <ExportIcon />
          {t("export")}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-48 shadow-float">
        <DropdownMenuItem disabled={disabled} onSelect={() => onExport("csv")}>
          <FileSpreadsheet />
          {t("exportCsv")}
        </DropdownMenuItem>
        <DropdownMenuItem disabled={disabled} onSelect={() => onExport("json")}>
          <Braces />
          {t("exportJson")}
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={onImport}>
          <Upload />
          {t("import")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
