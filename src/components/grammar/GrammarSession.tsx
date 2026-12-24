"use client";

import { useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Speech } from "@/components/art/Speech";
import { ExerciseSession } from "@/components/exercise/ExerciseSession";
import { Button } from "@/components/ui";
import type { LanguageConfig } from "@/config/languages";
import { buildGrammar, type GrammarQuestion } from "@/lib/exercises/build-grammar";
import type { Exercise } from "@/lib/exercises/types";

type GrammarSessionProps = {
  questions: GrammarQuestion[];
  language: LanguageConfig;
  backUrl: string;
  /** The rule, shown first. */
  children: ReactNode;
};

export function GrammarSession({
  questions,
  language,
  backUrl,
  children,
}: GrammarSessionProps) {
  const t = useTranslations("grammar");
  const [round, setRound] = useState(0);
  const [exercises, setExercises] = useState<Exercise[] | null>(null);

  /** Shuffles the questions, so every round is different. */
  function start() {
    setExercises(buildGrammar(questions));
    setRound(round + 1);
  }

  if (exercises) {
    return (
      <ExerciseSession
        key={round}
        exercises={exercises}
        language={language}
        mapUrl={backUrl}
        onAgain={start}
      />
    );
  }
  return (
    <>
      <Speech>{t("look")}</Speech>
      {children}
      <Button onClick={start}>{t("practice")}</Button>
    </>
  );
}
