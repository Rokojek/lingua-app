import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { SettingsForm } from "@/components/settings/SettingsForm";
import { Heading } from "@/components/ui";
import { courses } from "@/config/courses";
import { getLanguage } from "@/config/languages";
import { getCurrentCourse } from "@/lib/courses";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("settings"))("title") };
}

export default async function SettingsPage() {
  const t = await getTranslations("settings");
  const { slug } = await getCurrentCourse();

  return (
    <div className="mx-auto flex max-w-prose flex-col gap-xl">
      <Heading level={1} size="display">
        {t("title")}
      </Heading>
      <SettingsForm
        active={slug}
        courses={courses
          .filter(({ hidden }) => !hidden)
          .map(({ slug, title, base, target }) => ({
            slug,
            title,
            base,
            baseName: getLanguage(base).nativeName,
            target,
          }))}
      />
      <Link
        href={`/courses/${slug}/sources`}
        className="inline-flex min-h-control items-center font-bold text-primary underline underline-offset-4"
      >
        {t("sources")}
      </Link>
    </div>
  );
}
