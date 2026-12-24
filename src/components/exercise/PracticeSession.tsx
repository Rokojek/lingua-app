"use client";

import { useState, useSyncExternalStore } from "react";
import type { LanguageConfig } from "@/config/languages";
import { buildExercises, type PracticeMaterial } from "@/lib/exercises/build-exercises";
import { saveCompleted } from "@/lib/learner";
import { ExerciseSession } from "./ExerciseSession";

type PracticeSessionProps = {
  material: PracticeMaterial;
  language: LanguageConfig;
  /** Saved as finished at the end, see lesson-key.ts. */
  lesson: string;
  mapUrl: string;
  nextLessonUrl?: string;
};

/** Shuffles new exercises in the browser, because the page itself is a finished file. */
export function PracticeSession({ material, lesson, ...session }: PracticeSessionProps) {
  const [round, setRound] = useState(0);
  const inBrowser = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  if (!inBrowser) return null;
  return (
    <Round
      key={round}
      material={material}
      {...session}
      onComplete={() => saveCompleted(lesson)}
      onAgain={() => setRound(round + 1)}
    />
  );
}

type RoundProps = Omit<PracticeSessionProps, "lesson"> & {
  onComplete: () => void;
  onAgain: () => void;
};

function Round({ material, ...session }: RoundProps) {
  const [exercises] = useState(() => buildExercises(material));
  return <ExerciseSession exercises={exercises} {...session} />;
}
