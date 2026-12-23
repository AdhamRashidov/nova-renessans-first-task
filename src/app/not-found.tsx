import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Button } from "@/custom/button";
import { PATHS } from "@/routes/paths";

export default async function NotFound() {
  const t = await getTranslations("common");
  return (
    <main className="grid min-h-dvh place-content-center justify-items-center gap-5 p-6 text-center">
      <p className="text-6xl font-semibold text-primary">404</p>
      <h1 className="text-xl font-semibold">{t("notFound")}</h1>
      <Button asChild>
        <Link href={PATHS.DASHBOARD}>{t("backToDashboard")}</Link>
      </Button>
    </main>
  );
}
