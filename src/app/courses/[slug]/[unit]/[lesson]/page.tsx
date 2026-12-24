import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { BackLink } from "@/components/layout/BackLink";
import { GrammarNote } from "@/components/lesson/GrammarNote";
import { EntryList } from "@/components/lesson/EntryList";
import { LearnSession } from "@/components/lesson/LearnSession";
import { Heading } from "@/components/ui";
import { getTopic, inBase } from "@/lib/grammar";
import { getLesson } from "@/lib/lessons";

export { lessonParams as generateStaticParams } from "@/lib/static-params";

type Props = PageProps<"/courses/[slug]/[unit]/[lesson]">;

async function loadLesson(params: Props["params"]) {
  const { slug, unit, lesson } = await params;
  return getLesson(slug, unit, Number(lesson));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: (await loadLesson(params))?.title };
}

export default async function LessonPage({ params }: Props) {
  const lesson = await loadLesson(params);
  if (!lesson) notFound();
  const t = await getTranslations("lesson");
  const { unit, position } = lesson;
  const courseUrl = `/courses/${unit.course.slug}`;
  const { targetCode: language, baseCode } = unit.course.pair;
  const topic = getTopic({ target: language, unit: unit.slug, lesson: position });

  return (
    <div className="mx-auto flex max-w-prose flex-col gap-md">
      <BackLink href={courseUrl}>{t("backToMap")}</BackLink>
      <Heading level={1}>{lesson.title}</Heading>
      <LearnSession
        words={lesson.words}
        language={language}
        practiceUrl={`${courseUrl}/${unit.slug}/${position}/practice`}
        grammar={
          topic && {
            title: inBase(topic.title, baseCode),
            note: <GrammarNote>{inBase(topic.note, baseCode)}</GrammarNote>,
          }
        }
      >
        <Heading>{t("sentences")}</Heading>
        <EntryList entries={lesson.sentences} language={language} />
        <Heading>{t("words")}</Heading>
        <EntryList entries={lesson.words} language={language} />
      </LearnSession>
    </div>
  );
}
