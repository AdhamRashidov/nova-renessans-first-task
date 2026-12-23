import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { PageHeader } from "@/components/common/page-header";
import { Button } from "@/custom/button";
import { NAVIGATION } from "@/routes/navigation";
import { PATHS } from "@/routes/paths";
import { isSection } from "@/routes/sections";

type Props = { params: Promise<{ section: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { section } = await params;
  return isSection(section) ? { title: (await getTranslations("nav"))(section) } : {};
}

export default async function SectionPage({ params }: Props) {
  const { section } = await params;
  const item = NAVIGATION.find(({ id }) => id === section);
  if (!isSection(section) || !item) notFound();

  const t = await getTranslations();
  const Icon = item.icon;

  return (
    <>
      <PageHeader title={t(`nav.${section}`)} />
      <section className="grid min-h-96 place-content-center justify-items-center gap-3 rounded-lg border border-dashed p-8 text-center">
        <span className="mb-1 grid size-14 place-items-center rounded-lg bg-primary-soft text-link">
          <Icon className="size-7" />
        </span>
        <h2 className="text-lg font-semibold">{t("section.title")}</h2>
        <p className="max-w-sm text-muted-foreground">{t("section.description")}</p>
        <Button asChild variant="outline" className="mt-2">
          <Link href={PATHS.DASHBOARD}>{t("common.backToDashboard")}</Link>
        </Button>
      </section>
    </>
  );
}
