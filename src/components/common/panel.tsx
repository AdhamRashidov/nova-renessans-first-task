import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface PanelProps {
  title: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}

/** Titled dashboard card. */
export function Panel({ title, action, children, className }: PanelProps) {
  return (
    <section className={cn("flex min-w-0 flex-col rounded-[10px] border bg-card shadow-card", className)}>
      <header className="flex items-start justify-between gap-3 px-[22px] pt-[14px]">
        <h2 className="text-[18.5px] leading-7 font-semibold">{title}</h2>
        {action}
      </header>
      {children}
    </section>
  );
}
