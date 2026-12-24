import { cache } from "react";
import { withSpanishArticle } from "./article";
import { approvedAssets, findAudio, findImage, type Recording } from "./assets";
import { getCourseBySlug } from "./courses";
import { db } from "./db";

export const getUnit = cache(async (courseSlug: string, unitSlug: string) => {
  const course = await getCourseBySlug(courseSlug);
  if (!course) return null;
  const unit = await db.unit.findUnique({
    where: { courseId_slug: { courseId: course.id, slug: unitSlug } },
    include: {
      lessons: {
        orderBy: { position: "asc" },
        include: {
          _count: { select: { items: { where: { lexemeId: { not: null } } } } },
        },
      },
    },
  });
  return unit && { ...unit, course };
});

export type LessonEntry = {
  id: string;
  text: string;
  translation: string;
  /** A memory hint in the learner's language. */
  tip: string | null;
  audioUrl: Recording | null;
  imageUrl: string | null;
};

export const getLesson = cache(
  async (courseSlug: string, unitSlug: string, position: number) => {
    const unit = await getUnit(courseSlug, unitSlug);
    const summary = unit?.lessons.find((lesson) => lesson.position === position);
    if (!unit || !summary) return null;

    const { baseCode, targetCode } = unit.course.pair;
    const items = await db.lessonItem.findMany({
      where: { lessonId: summary.id },
      orderBy: { position: "asc" },
      include: {
        lexeme: {
          include: {
            assets: approvedAssets,
            translations: {
              where: { languageCode: baseCode },
              orderBy: { position: "asc" },
            },
          },
        },
        sentence: {
          include: {
            assets: approvedAssets,
            linksFrom: {
              where: { to: { languageCode: baseCode } },
              include: { to: true },
            },
          },
        },
      },
    });

    const words: LessonEntry[] = items.flatMap(({ lexeme }) =>
      lexeme
        ? {
            id: lexeme.id,
            text: targetCode === "es" ? withSpanishArticle(lexeme) : lexeme.lemma,
            translation: lexeme.translations.map(({ text }) => text).join(", "),
            tip: lexeme.translations.find(({ tip }) => tip)?.tip ?? null,
            audioUrl: findAudio(lexeme.assets),
            imageUrl: findImage(lexeme.assets)?.url ?? null,
          }
        : [],
    );
    const sentences: LessonEntry[] = items.flatMap(({ sentence }) =>
      sentence
        ? {
            id: sentence.id,
            text: sentence.text,
            translation: sentence.linksFrom[0]?.to.text ?? "",
            tip: null,
            audioUrl: findAudio(sentence.assets),
            imageUrl: null,
          }
        : [],
    );
    return { unit, position, title: summary.title, words, sentences };
  },
);
