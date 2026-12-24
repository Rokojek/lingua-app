import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Speech } from "@/components/art/Speech";
import { TopicList } from "@/components/grammar/TopicList";
import { Heading } from "@/components/ui";
import { getCurrentCourse } from "@/lib/courses";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("grammar"))("title") };
}

export default async function GrammarPage() {
  const t = await getTranslations("grammar");
  const { slug, pair, units } = await getCurrentCourse();

  return (
    <div className="mx-auto flex max-w-prose flex-col gap-lg">
      <Heading level={1} size="display">
        {t("title")}
      </Heading>
      <Speech>{t("intro")}</Speech>
      {units.map((unit) => (
        <section key={unit.id} className="flex flex-col gap-sm">
          <Heading>{unit.title}</Heading>
          <TopicList
            courseSlug={slug}
            unitSlug={unit.slug}
            target={pair.targetCode}
            base={pair.baseCode}
          />
          <Link
            href={`/courses/${slug}/${unit.slug}`}
            className="inline-flex min-h-control items-center font-bold text-primary underline underline-offset-4"
          >
            {t("summary", { unit: unit.title })}
          </Link>
        </section>
      ))}
    </div>
  );
}
