"use client";

import { clsx } from "clsx";
import { Lightbulb } from "lucide-react";
import { useTranslations } from "next-intl";
import { ButtonLink, Heading, ProgressBar, Text } from "@/components/ui";
import type { CourseWithUnits } from "@/lib/courses";
import { useLearner } from "@/lib/learner";
import { lessonKey } from "@/lib/lesson-key";
import { Boat } from "./Boat";
import { Island } from "./Island";

/** Where the islands stand, in percent of the map width. The route winds between them. */
const LEFT = 23;
const RIGHT = 77;

/** The whole course as a sea route: every lesson is an island. */
export function CourseMap({ course }: { course: CourseWithUnits }) {
  const t = useTranslations("map");
  const learner = useLearner();
  const completed = new Set(learner.completed);
  /** Units the learner knew before starting, see the placement test. */
  const known =
    course.units.findIndex(({ slug }) => slug === learner.known[course.slug]) + 1;
  const next = course.units
    .slice(known)
    .flatMap((unit) =>
      unit.lessons.map(({ position, title }) => ({
        key: lessonKey(course.slug, unit.slug, position),
        url: `/courses/${course.slug}/${unit.slug}/${position}`,
        title,
      })),
    )
    .find(({ key }) => !completed.has(key));

  const firstUnit = course.units[0];
  const firstKey = firstUnit && lessonKey(course.slug, firstUnit.slug, 1);

  return (
    <div className="flex flex-col gap-xl rounded-card bg-linear-to-b from-sea to-sea-deep px-md py-lg max-md:-mx-md max-md:rounded-none">
      {next && next.key !== firstKey && (
        <ButtonLink href={next.url} className="mx-auto w-full max-w-map">
          {t("continue", { lesson: next.title })}
        </ButtonLink>
      )}
      {course.units.map((unit, unitIndex) => {
        const unitUrl = `/courses/${course.slug}/${unit.slug}`;
        const states = unit.lessons.map(({ position }) => {
          const key = lessonKey(course.slug, unit.slug, position);
          if (completed.has(key)) return "done";
          if (unitIndex < known) return "known";
          return key === next?.key ? "current" : "ahead";
        });
        const done = states.filter(
          (state) => state === "done" || state === "known",
        ).length;

        return (
          <section key={unit.id} className="mx-auto w-full max-w-map">
            <div className="flex flex-col gap-sm rounded-card bg-surface p-md">
              <div className="flex flex-wrap items-start justify-between gap-x-md gap-y-sm">
                <div>
                  <Text size="small" className="font-bold text-primary">
                    {t("unit", { number: unit.position, total: course.units.length })}
                  </Text>
                  <Heading>{unit.title}</Heading>
                </div>
                <ButtonLink
                  href={unitUrl}
                  variant="secondary"
                  icon={<Lightbulb aria-hidden size={20} />}
                  aria-label={t("grammarFor", { unit: unit.title })}
                >
                  {t("grammar")}
                </ButtonLink>
              </div>
              <ProgressBar
                value={done / unit.lessons.length}
                label={t("progress", { unit: unit.title })}
              />
            </div>
            <ol className="mt-md">
              {unit.lessons.map((lesson, index) => {
                const onLeft = index % 2 === 0;
                const [from, to] = onLeft ? [LEFT, RIGHT] : [RIGHT, LEFT];
                return (
                  <li key={lesson.id} className="relative h-44">
                    {index < unit.lessons.length - 1 && (
                      <svg
                        viewBox="0 0 100 100"
                        preserveAspectRatio="none"
                        aria-hidden
                        className="absolute top-20 h-full w-full"
                      >
                        <path
                          d={`M${from} 0C${from} 60 ${to} 40 ${to} 100`}
                          fill="none"
                          vectorEffect="non-scaling-stroke"
                          strokeWidth="7"
                          strokeDasharray="1 17"
                          strokeLinecap="round"
                          className="stroke-art-foam"
                        />
                      </svg>
                    )}
                    <div
                      className="absolute top-0 -translate-x-1/2"
                      style={{ left: `${from}%` }}
                    >
                      <Island
                        href={`${unitUrl}/${lesson.position}`}
                        title={lesson.title}
                        number={lesson.position}
                        state={states[index]}
                        stateLabel={t(states[index])}
                      />
                    </div>
                    {states[index] === "current" && (
                      <Boat
                        className={clsx("absolute -top-4", onLeft ? "right-0" : "left-0")}
                      />
                    )}
                  </li>
                );
              })}
            </ol>
          </section>
        );
      })}
    </div>
  );
}
