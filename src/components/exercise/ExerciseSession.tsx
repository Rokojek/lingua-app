"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Mascot } from "@/components/art/Mascot";
import { Button, ButtonLink, Card, Heading, ProgressBar, Text } from "@/components/ui";
import type { LanguageConfig } from "@/config/languages";
import type { Exercise, WrittenExercise } from "@/lib/exercises/types";
import { ExerciseCard } from "./ExerciseCard";
import { SayCard } from "./SayCard";

type ExerciseSessionProps = {
  exercises: Exercise[];
  language: LanguageConfig;
  mapUrl: string;
  /** Called once, when every answer has been right. */
  onComplete?: () => void;
  /** Starts over with newly shuffled exercises. */
  onAgain: () => void;
  /** Missing in the last lesson of a unit. */
  nextLessonUrl?: string;
};

/** Goes through all exercises. Wrong ones come back at the end until they are right. */
export function ExerciseSession({
  exercises,
  language,
  mapUrl,
  onComplete,
  onAgain,
  nextLessonUrl,
}: ExerciseSessionProps) {
  const t = useTranslations("practice");
  const lesson = useTranslations("lesson");
  const [queue, setQueue] = useState(exercises);
  const [turn, setTurn] = useState(0);
  const [mistakes, setMistakes] = useState<WrittenExercise[]>([]);
  const [total, setTotal] = useState(exercises.length);
  const [current, ...rest] = queue;

  function finishWhenEmpty(left: Exercise[]) {
    if (left.length === 0) onComplete?.();
  }

  function skipSpeaking() {
    const left = queue.filter(({ type }) => type !== "say");
    setTotal(total - (queue.length - left.length));
    setTurn(turn + 1);
    setQueue(left);
    finishWhenEmpty(left);
  }

  function next(wasRight: boolean) {
    setTurn(turn + 1);
    setQueue(wasRight ? rest : [...rest, current]);
    if (wasRight) finishWhenEmpty(rest);
    if (!wasRight && current.type !== "say" && !mistakes.includes(current)) {
      setMistakes([...mistakes, current]);
    }
  }

  if (current) {
    const done = total - queue.length;
    return (
      <div className="flex flex-col gap-lg">
        <ProgressBar value={done / total} label={t("progress")} />
        {current.type === "say" ? (
          <SayCard
            key={turn}
            exercise={current}
            language={language}
            onDone={() => next(true)}
            onSkipAll={skipSpeaking}
          />
        ) : (
          <ExerciseCard key={turn} exercise={current} language={language} onDone={next} />
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-lg">
      <div role="status" className="flex flex-col items-center gap-sm text-center">
        <Mascot mood="cheer" className="w-40" />
        <Heading level={2} size="display">
          {t(onComplete ? "doneTitle" : "doneTopic")}
        </Heading>
        <Text>
          {t("score", {
            correct: total - mistakes.length,
            total,
          })}
        </Text>
      </div>
      {mistakes.length > 0 && (
        <Card>
          <Heading level={3} size="heading">
            {t("mistakes")}
          </Heading>
          <ul className="mt-sm flex flex-col gap-sm">
            {mistakes.map((exercise) => {
              const isMeaning = exercise.type === "choose" || exercise.type === "picture";
              const answer =
                exercise.type === "picture"
                  ? exercise.translation
                  : "answer" in exercise
                    ? exercise.answer
                    : exercise.accepted[0];
              const gap = "gap" in exercise ? exercise.gap : undefined;
              return (
                <li key={exercise.id}>
                  <strong lang={language.code}>
                    {isMeaning
                      ? exercise.prompt
                      : `${gap?.before ?? ""}${answer}${gap?.after ?? ""}`}
                  </strong>{" "}
                  <span className="text-muted">
                    {isMeaning ? answer : exercise.prompt}
                  </span>
                </li>
              );
            })}
          </ul>
        </Card>
      )}
      <div className="flex flex-col gap-sm md:flex-row">
        {nextLessonUrl && <ButtonLink href={nextLessonUrl}>{lesson("next")}</ButtonLink>}
        <Button variant="secondary" onClick={onAgain}>
          {t("again")}
        </Button>
        <ButtonLink href={mapUrl} variant="ghost">
          {t(onComplete ? "backToMap" : "backToTopics")}
        </ButtonLink>
      </div>
    </div>
  );
}
