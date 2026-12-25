import type { CourseWithUnits } from "./courses";
import { buildPlacementSets, seededRandom } from "./exercises/build-placement";
import { getMaterial } from "./practice";

/** Questions for the placement test, chosen when the app is built. */
export async function getPlacementUnits(course: CourseWithUnits) {
  return Promise.all(
    course.units.map(async (unit) => {
      const lessons = await Promise.all(
        unit.lessons.map(({ position }) => getMaterial(course.slug, unit.slug, position)),
      );
      return {
        slug: unit.slug,
        title: unit.title,
        level: unit.cefrLevel,
        sets: buildPlacementSets(
          lessons.flatMap((lesson) => lesson?.material ?? []),
          seededRandom(`${course.slug}/${unit.slug}`),
        ),
      };
    }),
  );
}

export type PlacementUnit = Awaited<ReturnType<typeof getPlacementUnits>>[number];
