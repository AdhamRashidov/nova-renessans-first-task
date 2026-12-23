import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Logo } from "@/assets/icons";
import { LoginForm } from "@/features/auth/login-form";
import { LanguageSwitch } from "@/layout/language-switch";
import { PATHS } from "@/routes/paths";

type Props = { searchParams: Promise<{ next?: string | string[] }> };

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("auth"))("submit") };
}

/** Only same-site paths are allowed, so the link cannot be used as an open redirect. */
const safePath = (next: string | string[] | undefined) =>
  typeof next === "string" && /^\/(?![/\\])/.test(next) ? next : PATHS.DASHBOARD;

export default async function LoginPage({ searchParams }: Props) {
  const [{ next }, t] = await Promise.all([searchParams, getTranslations("auth")]);

  return (
    <main className="relative grid min-h-dvh place-items-center bg-sidebar p-4">
      <div className="absolute top-4 right-4">
        <LanguageSwitch />
      </div>
      <div className="w-full max-w-[400px] animate-in fade-in slide-in-from-bottom-2 duration-300">
        <Logo className="mx-auto size-12" />
        <h1 className="mt-5 text-center text-2xl font-semibold">{t("title")}</h1>
        <p className="mt-1.5 text-center text-muted-foreground">{t("subtitle")}</p>
        <div className="mt-7 rounded-lg border bg-card p-6 shadow-float">
          <LoginForm redirectTo={safePath(next)} />
        </div>
      </div>
    </main>
  );
}
