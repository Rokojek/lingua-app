"use client";

import { useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";
import { Speech } from "@/components/art/Speech";
import { Button, ButtonLink, Card } from "@/components/ui";
import { saveKnownUnit, useLearner } from "@/lib/learner";

/** Asked once, above the map of a course that has not been started yet. */
export function WhereToStart({ course }: { course: string }) {
  const t = useTranslations("placement");
  const { known, completed } = useLearner();
  // Whether the course is new is known only in the browser.
  const inBrowser = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const begun =
    course in known || completed.some((lesson) => lesson.startsWith(`${course}/`));
  if (!inBrowser || begun) return null;

  return (
    <Card className="mx-auto flex w-full max-w-map flex-col gap-md">
      <Speech mood="happy">{t("question")}</Speech>
      <Button onClick={() => saveKnownUnit(course, null)}>{t("zero")}</Button>
      <ButtonLink href={`/courses/${course}/placement`} variant="secondary">
        {t("check")}
      </ButtonLink>
    </Card>
  );
}
