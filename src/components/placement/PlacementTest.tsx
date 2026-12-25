"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Mascot } from "@/components/art/Mascot";
import { Speech } from "@/components/art/Speech";
import { ExerciseCard } from "@/components/exercise/ExerciseCard";
import { BackLink } from "@/components/layout/BackLink";
import { Button, ButtonLink, Heading, ProgressBar, Text } from "@/components/ui";
import type { LanguageConfig } from "@/config/languages";
import {
  answerPlacement,
  askedUnit,
  placementProgress,
  startPlacement,
} from "@/lib/exercises/placement";
import { saveKnownUnit } from "@/lib/learner";
import type { PlacementUnit } from "@/lib/placement";

type PlacementTestProps = {
  course: string;
  units: PlacementUnit[];
  language: LanguageConfig;
};

/** A short test that suggests where to start. Easier or harder after every unit. */
export function PlacementTest({ course, units, language }: PlacementTestProps) {
  const t = useTranslations("placement");
  const [started, setStarted] = useState(false);
  const [state, setState] = useState(() => startPlacement(units.length));
  const [variant, setVariant] = useState(0);
  const [turn, setTurn] = useState(0);
  const asked = askedUnit(state);
  const mapUrl = `/courses/${course}`;

  function start() {
    setVariant(Math.floor(Math.random() * 1000));
    setStarted(true);
  }

  if (!started) {
    return (
      <div className="flex flex-col gap-lg">
        <BackLink href={mapUrl}>{t("close")}</BackLink>
        <Speech mood="happy">{t("intro")}</Speech>
        <Text>{t("rules")}</Text>
        <Button onClick={start}>{t("start")}</Button>
      </div>
    );
  }

  if (asked !== null) {
    const { sets } = units[asked - 1];
    const set = sets[variant % sets.length];
    return (
      <div className="flex flex-col gap-lg">
        <BackLink href={mapUrl}>{t("close")}</BackLink>
        <ProgressBar
          value={placementProgress(state, units.length, set.length)}
          label={t("progress")}
        />
        <ExerciseCard
          key={turn}
          exercise={set[state.right + state.wrong]}
          language={language}
          onDone={(wasRight) => {
            const next = answerPlacement(state, wasRight, set.length);
            setState(next);
            setTurn(turn + 1);
            if (askedUnit(next) === null) {
              saveKnownUnit(course, units[next.known - 1]?.slug ?? null);
            }
          }}
        />
      </div>
    );
  }

  const first = units.at(state.known);
  return (
    <div className="flex flex-col gap-lg">
      <div role="status" className="flex flex-col items-center gap-sm text-center">
        <Mascot mood="cheer" className="w-40" />
        <Heading level={2} size="display">
          {first
            ? t("result", { number: state.known + 1, unit: first.title })
            : t("resultAll")}
        </Heading>
        <Text>
          {!first
            ? t("resultAllHelp", { level: units[units.length - 1].level })
            : state.known === 0
              ? t("resultZeroHelp")
              : t("resultHelp", { count: state.known, level: first.level })}
        </Text>
      </div>
      <div className="flex flex-col gap-sm">
        <ButtonLink href={first ? `${mapUrl}/${first.slug}/1` : mapUrl}>
          {first ? t("go") : t("map")}
        </ButtonLink>
        {first && (
          <ButtonLink href={mapUrl} variant="secondary">
            {t("map")}
          </ButtonLink>
        )}
        {state.known > 0 && (
          <ButtonLink
            href={mapUrl}
            variant="ghost"
            onClick={() => saveKnownUnit(course, null)}
          >
            {t("zero")}
          </ButtonLink>
        )}
      </div>
    </div>
  );
}
