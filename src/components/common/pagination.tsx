import { cn } from "@/lib/utils";
import { getPageItems } from "@/utils/pagination";

interface PaginationProps {
  page: number;
  pages: number;
  onChange: (page: number) => void;
  label: string;
  pageLabel: (page: number) => string;
}

export function Pagination({ page, pages, onChange, label, pageLabel }: PaginationProps) {
  return (
    <nav aria-label={label}>
      <ul className="flex items-center gap-0.5">
        {getPageItems(page, pages).map((item) => (
          <li key={item}>
            {typeof item === "number" ? (
              <button
                type="button"
                aria-label={pageLabel(item)}
                aria-current={item === page ? "page" : undefined}
                onClick={() => onChange(item)}
                className={cn(
                  "grid size-[37px] place-items-center rounded-full text-[15px] font-medium tabular outline-none transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/40",
                  item === page ? "bg-primary-soft text-link" : "text-foreground/80 hover:bg-accent",
                )}
              >
                {item}
              </button>
            ) : (
              <span aria-hidden className="grid size-[37px] place-items-center text-muted-foreground">
                …
              </span>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
