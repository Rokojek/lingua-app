"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Mascot } from "@/components/art/Mascot";
import { SayCard } from "@/components/exercise/SayCard";
import { ButtonLink, Heading, ProgressBar, Text } from "@/components/ui";
import type { LanguageConfig } from "@/config/languages";
import type { SayExercise } from "@/lib/exercises/types";

type SpeakSessionProps = {
  exercises: SayExercise[];
  language: LanguageConfig;
  overviewUrl: string;
  /** Missing in the last lesson of a unit. */
  nextUrl?: string;
};

/** All sentences of a lesson, said aloud one by one. */
export function SpeakSession({
  exercises,
  language,
  overviewUrl,
  nextUrl,
}: SpeakSessionProps) {
  const t = useTranslations("speaking");
  const [step, setStep] = useState(0);
  const [said, setSaid] = useState(0);
  const current = exercises.at(step);

  if (current && step < exercises.length) {
    return (
      <>
        <ProgressBar value={step / exercises.length} label={t("session")} />
        <SayCard
          key={step}
          exercise={current}
          language={language}
          onDone={(wasGood) => {
            if (wasGood) setSaid(said + 1);
            setStep(step + 1);
          }}
        />
      </>
    );
  }
  return (
    <>
      <div role="status" className="flex flex-col items-center gap-sm text-center">
        <Mascot mood="cheer" className="w-40" />
        <Heading level={2} size="display">
          {t("doneTitle")}
        </Heading>
        <Text>{t("result", { said, total: exercises.length })}</Text>
      </div>
      {nextUrl && <ButtonLink href={nextUrl}>{t("nextLesson")}</ButtonLink>}
      <ButtonLink href={overviewUrl} variant={nextUrl ? "ghost" : "primary"}>
        {t("back")}
      </ButtonLink>
    </>
  );
}
