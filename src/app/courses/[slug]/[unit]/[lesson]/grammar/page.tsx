import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { GrammarSession } from "@/components/grammar/GrammarSession";
import { BackLink } from "@/components/layout/BackLink";
import { GrammarNote } from "@/components/lesson/GrammarNote";
import { Heading } from "@/components/ui";
import { getLanguage } from "@/config/languages";
import { getTopic, inBase, toGrammarQuestions } from "@/lib/grammar";
import { getUnit } from "@/lib/lessons";

export { lessonParams as generateStaticParams } from "@/lib/static-params";

type Props = PageProps<"/courses/[slug]/[unit]/[lesson]/grammar">;

async function loadTopic(params: Props["params"]) {
  const { slug, unit: unitSlug, lesson } = await params;
  const unit = await getUnit(slug, unitSlug);
  if (!unit) return null;
  const { targetCode, baseCode } = unit.course.pair;
  const topic = getTopic({ target: targetCode, unit: unitSlug, lesson: Number(lesson) });
  return topic ? { topic, targetCode, baseCode } : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await loadTopic(params);
  return { title: found ? inBase(found.topic.title, found.baseCode) : undefined };
}

export default async function TopicPage({ params }: Props) {
  const found = await loadTopic(params);
  if (!found) notFound();
  const t = await getTranslations("grammar");
  const { topic, targetCode, baseCode } = found;
  const listUrl = `/courses/${(await params).slug}/grammar`;

  return (
    <div className="mx-auto flex max-w-prose flex-col gap-md">
      <BackLink href={listUrl}>{t("back")}</BackLink>
      <Heading level={1}>{inBase(topic.title, baseCode)}</Heading>
      <GrammarSession
        questions={toGrammarQuestions(topic, baseCode)}
        language={getLanguage(targetCode)}
        backUrl={listUrl}
      >
        <GrammarNote>{inBase(topic.note, baseCode)}</GrammarNote>
      </GrammarSession>
    </div>
  );
}
