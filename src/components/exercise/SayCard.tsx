"use client";

import { useEffect, useRef, useState } from "react";
import { clsx } from "clsx";
import { Check, Mic, Square, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { Mascot } from "@/components/art/Mascot";
import { Speech } from "@/components/art/Speech";
import { PlayButton } from "@/components/lesson/PlayButton";
import { ActionBar, Button, Heading, Text } from "@/components/ui";
import type { LanguageConfig } from "@/config/languages";
import { checkSpeech, type SpokenWord } from "@/lib/exercises/check-speech";
import type { SayExercise } from "@/lib/exercises/types";
import { saveSpoken, spokenKey } from "@/lib/learner";
import { playAudio, stopAudio } from "@/lib/play-audio";
import { showWhole } from "@/lib/show-whole";
import { canRecognize, listen } from "@/lib/speech/recognizer";
import { startRecording } from "@/lib/speech/recorder";

type SayCardProps = {
  exercise: SayExercise;
  language: LanguageConfig;
  onDone: (wasGood: boolean) => void;
  /** "I can't speak now": leaves out all speaking exercises. */
  onSkipAll?: () => void;
};

type State =
  | { step: "ready"; problem?: "silence" | "blocked" | "insecure" }
  | { step: "listening" }
  | { step: "checked"; words: SpokenWord[]; share: number }
  /** Without speech recognition the learner compares two recordings. */
  | { step: "recorded"; url: string };

/** Most of the sentence was understood, so a listener would get it too. */
const GOOD_SHARE = 0.75;

/** Say a sentence aloud. A mistake never costs anything: try again or go on. */
export function SayCard({ exercise, language, onDone, onSkipAll }: SayCardProps) {
  const t = useTranslations("say");
  const lesson = useTranslations("lesson");
  const { cue, text, prompt, audioUrl, free } = exercise;
  const [state, setState] = useState<State>({ step: "ready" });
  const [selfCheck, setSelfCheck] = useState(false);
  const active = useRef<{ stop: () => void; cancel?: () => void }>(undefined);

  // The microphone must never stay on after leaving the exercise.
  useEffect(() => () => (active.current?.cancel ?? active.current?.stop)?.(), []);

  function save() {
    saveSpoken(spokenKey(language.code, text));
  }

  async function record() {
    try {
      const recording = await startRecording();
      active.current = {
        stop: () =>
          void recording.stop().then((url) => {
            setState({ step: "recorded", url });
            playAudio(url);
          }),
        cancel: () => void recording.stop(),
      };
    } catch {
      setState({ step: "ready", problem: "blocked" });
    }
  }

  async function start() {
    stopAudio();
    // Browsers give the microphone only to https pages and to localhost.
    if (!window.isSecureContext) return setState({ step: "ready", problem: "insecure" });
    setState({ step: "listening" });
    if (selfCheck || !canRecognize()) {
      setSelfCheck(true);
      return record();
    }
    const listening = listen(language.ttsLocale);
    active.current = listening;
    const result = await listening.result;
    if (result.type === "heard") {
      const checked = checkSpeech(result.guesses, text, free);
      setState({ step: "checked", ...checked });
      if (checked.share >= GOOD_SHARE) save();
    } else if (result.type === "unavailable") {
      setSelfCheck(true);
      setState({ step: "ready" });
    } else {
      setState({ step: "ready", problem: result.type });
    }
  }

  const listening = state.step === "listening";
  const isGood = state.step === "checked" && state.share >= GOOD_SHARE;
  const isDone = isGood || state.step === "recorded";

  return (
    <div className="flex flex-col gap-lg">
      <Text muted>{t(cue ? "reply" : "title")}</Text>
      {cue && (
        <Speech>
          <span className="flex items-center gap-sm">
            {cue.audioUrl && (
              <PlayButton url={cue.audioUrl} label={lesson("play", { text: cue.text })} />
            )}
            <span>
              <span lang={language.code} className="block text-heading">
                {cue.text}
              </span>
              <span className="font-normal text-muted">{cue.translation}</span>
            </span>
          </span>
        </Speech>
      )}

      <div className="flex items-center gap-md rounded-card border border-border bg-surface p-lg shadow-card">
        {audioUrl && <PlayButton url={audioUrl} label={lesson("play", { text })} large />}
        <div>
          <Heading level={2} lang={language.code}>
            {text}
          </Heading>
          <Text muted>{prompt}</Text>
          {free.length > 0 && <Text size="small">{t("ownWords")}</Text>}
        </div>
      </div>

      <div role="status" className="flex flex-col gap-md">
        {listening && (
          <Text className="text-center font-bold">
            {t(selfCheck ? "recording" : "listening")}
          </Text>
        )}
        {state.step === "ready" && state.problem && (
          <Text className="text-center font-bold">{t(state.problem)}</Text>
        )}
        {state.step === "checked" && (
          <div
            ref={showWhole}
            className={clsx(
              "max-md:scroll-mb-36 flex items-center gap-md rounded-card p-md",
              isGood ? "bg-success-soft text-success" : "bg-warning-soft text-warning",
            )}
          >
            <Mascot mood={isGood ? "cheer" : "think"} className="w-20 shrink-0" />
            <div>
              <p className="text-heading font-extrabold">
                {t(isGood ? "good" : "almost")}
              </p>
              <ul lang={language.code} className="mt-sm flex flex-wrap gap-sm">
                {state.words.map(({ word, heard }, index) => (
                  <li
                    key={index}
                    className="flex items-center gap-xs rounded-pill bg-surface px-md py-xs font-bold text-text"
                  >
                    {heard ? (
                      <Check aria-label={t("heard")} size={18} className="text-success" />
                    ) : (
                      <X aria-label={t("notHeard")} size={18} className="text-danger" />
                    )}
                    {word}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
        {state.step === "recorded" && (
          <div
            ref={showWhole}
            className="max-md:scroll-mb-36 flex items-center gap-md rounded-card bg-primary-soft p-md"
          >
            <PlayButton url={state.url} label={t("playMine")} />
            <Text>{t("compare")}</Text>
          </div>
        )}
      </div>

      <ActionBar>
        {listening ? (
          <Button
            onClick={() => active.current?.stop()}
            icon={<Square aria-hidden size={20} fill="currentColor" />}
          >
            {t("stop")}
          </Button>
        ) : (
          <>
            {isDone && (
              <Button
                variant="success"
                onClick={() => {
                  // Nobody else checks a self-made recording, so going on means "sounds good".
                  if (state.step === "recorded") save();
                  onDone(true);
                }}
              >
                {t("next")}
              </Button>
            )}
            <Button
              variant={isDone ? "secondary" : "primary"}
              onClick={start}
              icon={<Mic aria-hidden size={24} />}
            >
              {t(state.step === "ready" ? "speak" : "again")}
            </Button>
            {state.step === "checked" && !isGood && (
              <Button variant="ghost" onClick={() => onDone(false)}>
                {t("goOn")}
              </Button>
            )}
            {state.step === "ready" && (
              <Button variant="ghost" onClick={onSkipAll ?? (() => onDone(false))}>
                {t(onSkipAll ? "skipAll" : "skip")}
              </Button>
            )}
          </>
        )}
      </ActionBar>
      <Text size="small" muted className="text-center">
        {t(selfCheck ? "privacyLocal" : "privacy")}
      </Text>
    </div>
  );
}
