import type { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  subtitle?: ReactNode;
  children?: ReactNode;
}

export function PageHeader({ title, subtitle, children }: PageHeaderProps) {
  return (
    <header className="mb-6 flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
      <div>
        <h1 className="text-[27px] leading-10 font-semibold tracking-[-0.005em] sm:text-[32px]">{title}</h1>
        {subtitle && <p className="mt-0.5 text-[16.5px] text-foreground/85">{subtitle}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-3">{children}</div>}
    </header>
  );
}
