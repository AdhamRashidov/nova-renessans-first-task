import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { getSession } from "@/features/auth/session";
import { SessionProvider } from "@/features/auth/session-provider";
import { MainLayout } from "@/layout/main-layout";
import { PATHS } from "@/routes/paths";

export default async function Layout({ children }: { children: ReactNode }) {
  const user = await getSession();
  if (!user) redirect(PATHS.LOGIN);

  return (
    <SessionProvider user={user}>
      <MainLayout>{children}</MainLayout>
    </SessionProvider>
  );
}
