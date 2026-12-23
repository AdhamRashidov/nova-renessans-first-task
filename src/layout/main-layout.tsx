import type { ReactNode } from "react";
import { DataPreloader } from "./data-preloader";
import { MobileHeader } from "./mobile-header";
import { SidebarContent } from "./sidebar";

export function MainLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col lg:flex-row">
      <DataPreloader />
      <aside className="sticky top-0 hidden h-dvh w-[234px] shrink-0 border-r border-sidebar-border lg:block">
        <SidebarContent />
      </aside>
      <MobileHeader />
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-7 lg:pt-8">
        <div className="mx-auto max-w-[1440px]">{children}</div>
      </main>
    </div>
  );
}
