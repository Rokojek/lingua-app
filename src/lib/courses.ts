import { cache } from "react";
import { slug } from "next/root-params";
import { db } from "./db";

export const getCourseBySlug = cache((courseSlug: string) =>
  db.course.findUnique({
    where: { slug: courseSlug },
    include: {
      pair: { include: { base: true, target: true } },
      units: {
        orderBy: { position: "asc" },
        include: { lessons: { orderBy: { position: "asc" } } },
      },
    },
  }),
);

export type CourseWithUnits = NonNullable<Awaited<ReturnType<typeof getCourseBySlug>>>;

/** The course in the address of the page. */
export async function getCurrentCourse() {
  const course = await getCourseBySlug((await slug()) ?? "");
  if (!course) throw new Error("No such course. Run: npm run db:setup");
  return course;
}
