import { courses, defaultCourseSlug } from "@/config/courses";
import { languages } from "@/config/languages";
import { sources } from "@/config/sources";
import type { Prisma } from "@/generated/prisma/client";

/** Safe to run many times: it updates existing rows and keeps the learner's choices. */
export async function seedDatabase(db: Prisma.TransactionClient, userId: string) {
  for (const { code, name, nativeName, ttsLocale } of languages) {
    const data = { name, nativeName, ttsLocale };
    await db.language.upsert({
      where: { code },
      update: data,
      create: { code, ...data },
    });
  }

  for (const { slug, ...data } of sources) {
    await db.source.upsert({ where: { slug }, update: data, create: { slug, ...data } });
  }

  for (const { slug, base, target, title, description } of courses) {
    const codes = { baseCode: base, targetCode: target };
    const pair = await db.languagePair.upsert({
      where: { baseCode_targetCode: codes },
      update: {},
      create: codes,
    });
    const data = { title, description, pairId: pair.id };
    await db.course.upsert({ where: { slug }, update: data, create: { slug, ...data } });
  }

  await db.user.upsert({
    where: { id: userId },
    update: {},
    create: { id: userId, displayName: "Learner" },
  });

  const hidden = courses.filter((course) => course.hidden).map(({ slug }) => slug);
  await db.enrollment.deleteMany({ where: { course: { slug: { in: hidden } } } });
  for (const { id: courseId, slug } of await db.course.findMany({
    where: { slug: { notIn: hidden } },
  })) {
    // The most recent enrollment is the active course.
    const startedAt = slug === defaultCourseSlug ? new Date() : new Date(0);
    await db.enrollment.upsert({
      where: { userId_courseId: { userId, courseId } },
      update: {},
      create: { userId, courseId, startedAt },
    });
  }
}
