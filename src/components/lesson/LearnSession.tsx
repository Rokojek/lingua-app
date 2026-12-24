"use client";

import { useState, type ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Speech } from "@/components/art/Speech";
import {
  ActionBar,
  Button,
  ButtonLink,
  Heading,
  IconButton,
  Photo,
  ProgressBar,
  Text,
} from "@/components/ui";
import type { LessonEntry } from "@/lib/lessons";
import { playAudio } from "@/lib/play-audio";
import { PlayButton } from "./PlayButton";

type LearnSessionProps = {
  words: LessonEntry[];
  language: string;
  practiceUrl: string;
  /** The grammar rule of the lesson, shown after the words. */
  grammar?: { title: string; note: ReactNode };
  /** Shown after the last word: everything from the lesson at a glance. */
  children: ReactNode;
};

/** Step 1 of a lesson: meet the words one at a time, then see them in sentences. */
export function LearnSession({
  words,
  language,
  practiceUrl,
  grammar,
  children,
}: LearnSessionProps) {
  const t = useTranslations("learn");
  const lesson = useTranslations("lesson");
  const locale = useLocale();
  const [step, setStep] = useState(0);
  const word = words.at(step);
  const stepCount = words.length + (grammar ? 1 : 0);

  function goTo(nextStep: number) {
    setStep(nextStep);
    const url = words.at(nextStep)?.audioUrl;
    if (nextStep < words.length && url) playAudio(url);
  }

  return (
    <div className="flex flex-col gap-lg">
      <div className="flex items-center gap-sm">
        <IconButton
          label={t("back")}
          disabled={step === 0}
          onClick={() => goTo(step - 1)}
        >
          <ArrowLeft aria-hidden />
        </IconButton>
        <ProgressBar value={step / stepCount} label={t("progress")} />
      </div>

      {word && step < words.length ? (
        <>
          <Speech>{word.tip ?? t("listen")}</Speech>
          <div
            aria-live="polite"
            className="overflow-hidden rounded-card border border-border bg-surface shadow-card"
          >
            {word.imageUrl && (
              <Photo
                src={word.imageUrl}
                alt=""
                className="max-h-64 w-full max-md:max-h-48"
              />
            )}
            <div className="flex items-center gap-md p-lg">
              {word.audioUrl && (
                <PlayButton
                  url={word.audioUrl}
                  label={lesson("play", { text: word.text })}
                  large
                />
              )}
              <div>
                <Heading level={2} size="display" lang={language}>
                  {word.text}
                </Heading>
                <Text muted lang={locale} className="text-heading">
                  {word.translation}
                </Text>
              </div>
            </div>
          </div>
          <ActionBar>
            <Button onClick={() => goTo(step + 1)}>{t("next")}</Button>
            <ButtonLink href={practiceUrl} variant="ghost">
              {t("skip")}
            </ButtonLink>
          </ActionBar>
        </>
      ) : grammar && step < stepCount ? (
        <>
          <Speech>{t("rule")}</Speech>
          <Heading>{grammar.title}</Heading>
          {grammar.note}
          <ActionBar>
            <Button onClick={() => goTo(step + 1)}>{t("next")}</Button>
          </ActionBar>
        </>
      ) : (
        <>
          <Speech mood="cheer">{t("done")}</Speech>
          <ButtonLink href={practiceUrl}>{t("practice")}</ButtonLink>
          {children}
        </>
      )}
    </div>
  );
}
