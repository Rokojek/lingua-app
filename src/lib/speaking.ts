import type { CourseWithUnits } from "./courses";
import { db } from "./db";

/** The sentences of every lesson, to count how many the learner has said. */
export async function getSentencesToSay(course: CourseWithUnits) {
  const items = await db.lessonItem.findMany({
    where: { sentenceId: { not: null }, lesson: { unit: { courseId: course.id } } },
    orderBy: { position: "asc" },
    include: { sentence: true },
  });
  return course.units.map((unit) => ({
    title: unit.title,
    lessons: unit.lessons.map(({ id, title, position }) => ({
      title,
      url: `/courses/${course.slug}/${unit.slug}/${position}/speaking`,
      sentences: items.flatMap(({ lessonId, sentence }) =>
        lessonId === id && sentence ? sentence.text : [],
      ),
    })),
  }));
}

export type UnitToSay = Awaited<ReturnType<typeof getSentencesToSay>>[number];
