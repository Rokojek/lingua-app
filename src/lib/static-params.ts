import { getCourseBySlug } from "./courses";

type Params = { params: { slug: string } };

/** All units of a course. The app is a set of files, so every address is known upfront. */
export async function unitParams({ params: { slug } }: Params) {
  const course = await getCourseBySlug(slug);
  return (course?.units ?? []).map((unit) => ({ unit: unit.slug }));
}

export async function lessonParams({ params: { slug } }: Params) {
  const course = await getCourseBySlug(slug);
  return (course?.units ?? []).flatMap((unit) =>
    unit.lessons.map(({ position }) => ({ unit: unit.slug, lesson: String(position) })),
  );
}
