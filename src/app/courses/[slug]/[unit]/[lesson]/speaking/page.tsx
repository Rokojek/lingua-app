import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { BackLink } from "@/components/layout/BackLink";
import { SpeakSession } from "@/components/speaking/SpeakSession";
import { getLanguage } from "@/config/languages";
import { getLesson } from "@/lib/lessons";
import { getSpeaking } from "@/lib/practice";

export { lessonParams as generateStaticParams } from "@/lib/static-params";

type Props = PageProps<"/courses/[slug]/[unit]/[lesson]/speaking">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, unit, lesson } = await params;
  const t = await getTranslations("speaking");
  const title = (await getLesson(slug, unit, Number(lesson)))?.title;
  return { title: title && t("lesson", { title }) };
}

export default async function SpeakPage({ params }: Props) {
  const { slug, unit: unitSlug, lesson } = await params;
  const speaking = await getSpeaking(slug, unitSlug, Number(lesson));
  if (!speaking) notFound();
  const t = await getTranslations("speaking");
  const { unit, position, title, exercises } = speaking;

  return (
    <div className="mx-auto flex max-w-prose flex-col gap-lg">
      <BackLink href={`/courses/${slug}/speaking`}>{t("back")}</BackLink>
      <h1 className="sr-only">{t("lesson", { title })}</h1>
      <SpeakSession
        exercises={exercises}
        language={getLanguage(unit.course.pair.targetCode)}
        overviewUrl={`/courses/${slug}/speaking`}
        nextUrl={
          position < unit.lessons.length
            ? `/courses/${slug}/${unit.slug}/${position + 1}/speaking`
            : undefined
        }
      />
    </div>
  );
}
