import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Speech } from "@/components/art/Speech";
import { TopicList } from "@/components/grammar/TopicList";
import { BackLink } from "@/components/layout/BackLink";
import { GrammarNote } from "@/components/lesson/GrammarNote";
import { Heading } from "@/components/ui";
import { getUnit } from "@/lib/lessons";

export { unitParams as generateStaticParams } from "@/lib/static-params";

type Props = PageProps<"/courses/[slug]/[unit]">;

async function loadUnit(params: Props["params"]) {
  const { slug, unit } = await params;
  return getUnit(slug, unit);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: (await loadUnit(params))?.title };
}

export default async function UnitPage({ params }: Props) {
  const unit = await loadUnit(params);
  if (!unit) notFound();
  const t = await getTranslations();

  return (
    <div className="mx-auto flex max-w-prose flex-col gap-lg">
      <BackLink href={`/courses/${unit.course.slug}`}>{t("unit.back")}</BackLink>
      <Heading level={1} size="display">
        {unit.title}
      </Heading>
      <Speech>{t("unit.intro")}</Speech>
      <TopicList
        courseSlug={unit.course.slug}
        unitSlug={unit.slug}
        target={unit.course.pair.targetCode}
        base={unit.course.pair.baseCode}
      />
      {unit.grammarNote && <GrammarNote>{unit.grammarNote}</GrammarNote>}
    </div>
  );
}
