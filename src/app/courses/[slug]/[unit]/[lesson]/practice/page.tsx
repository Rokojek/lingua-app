import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { PracticeSession } from "@/components/exercise/PracticeSession";
import { BackLink } from "@/components/layout/BackLink";
import { getLanguage } from "@/config/languages";
import { lessonKey } from "@/lib/lesson-key";
import { getLesson } from "@/lib/lessons";
import { getMaterial } from "@/lib/practice";

export { lessonParams as generateStaticParams } from "@/lib/static-params";

type Props = PageProps<"/courses/[slug]/[unit]/[lesson]/practice">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, unit, lesson } = await params;
  const t = await getTranslations("practice");
  const title = (await getLesson(slug, unit, Number(lesson)))?.title;
  return { title: title && t("title", { lesson: title }) };
}

export default async function PracticePage({ params }: Props) {
  const { slug, unit: unitSlug, lesson } = await params;
  const practice = await getMaterial(slug, unitSlug, Number(lesson));
  if (!practice) notFound();
  const t = await getTranslations("practice");
  const { unit, position, title, material } = practice;
  const unitUrl = `/courses/${slug}/${unit.slug}`;

  return (
    <div className="mx-auto flex max-w-prose flex-col gap-md">
      <BackLink href={`${unitUrl}/${position}`}>{t("close")}</BackLink>
      <h1 className="sr-only">{t("title", { lesson: title })}</h1>
      <PracticeSession
        material={material}
        language={getLanguage(unit.course.pair.targetCode)}
        mapUrl={`/courses/${slug}`}
        lesson={lessonKey(slug, unit.slug, position)}
        nextLessonUrl={
          position < unit.lessons.length ? `${unitUrl}/${position + 1}` : undefined
        }
      />
    </div>
  );
}
