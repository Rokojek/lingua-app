"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { PlayButton } from "@/components/lesson/PlayButton";
import { ActionBar, Badge, Button, Heading, Photo, Text } from "@/components/ui";
import type { LanguageConfig } from "@/config/languages";
import { checkAnswer, type AnswerCheck } from "@/lib/exercises/check-answer";
import type { WrittenExercise } from "@/lib/exercises/types";
import { saveReport } from "@/lib/learner";
import { playAudio } from "@/lib/play-audio";
import { ChoiceField } from "./ChoiceField";
import { Feedback } from "./Feedback";
import { OrderField } from "./OrderField";
import { PictureField } from "./PictureField";
import { TextField } from "./TextField";

type ExerciseCardProps = {
  exercise: WrittenExercise;
  language: LanguageConfig;
  onDone: (wasRight: boolean) => void;
};

/** One exercise: question, answer field, feedback. Remounted for every question. */
export function ExerciseCard({ exercise, language, onDone }: ExerciseCardProps) {
  const t = useTranslations("practice");
  const lesson = useTranslations("lesson");
  const [text, setText] = useState("");
  const [tiles, setTiles] = useState<number[]>([]);
  const [check, setCheck] = useState<AnswerCheck | null>(null);
  const [accepted, setAccepted] = useState(false);
  const nextButton = useRef<HTMLButtonElement>(null);

  // Enter moves on after checking.
  useEffect(() => {
    if (check) nextButton.current?.focus();
  }, [check]);

  const isGrammar = exercise.type === "grammar";
  const isMeaning = exercise.type === "choose" || exercise.type === "picture";
  const isChoice = isMeaning || isGrammar;
  const expectedAnswer =
    exercise.type === "picture"
      ? exercise.translation
      : "answer" in exercise
        ? exercise.answer
        : exercise.accepted[0];

  const answer =
    exercise.type === "order"
      ? tiles.map((index) => exercise.tiles[index]).join(" ")
      : text.trim();

  function finish(result: AnswerCheck) {
    setCheck(result);
    if (exercise.audioUrl) playAudio(exercise.audioUrl);
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (check) return onDone(check.verdict !== "wrong" || accepted);
    if (!answer) return;
    if ("answer" in exercise) {
      const verdict = answer === exercise.answer ? "correct" : "wrong";
      finish({ verdict, note: null, expected: expectedAnswer });
    } else {
      finish(checkAnswer(answer, exercise.accepted, language));
    }
  }

  function giveUp() {
    finish({ verdict: "wrong", note: null, expected: expectedAnswer });
  }

  function dispute(expected: string) {
    setAccepted(true);
    saveReport({ prompt: exercise.prompt, expected, answer });
  }

  const canDispute = check?.verdict === "wrong" && answer !== "" && !isChoice;

  return (
    <form onSubmit={submit} className="flex flex-col gap-lg">
      <div className="flex flex-col gap-sm">
        <Text muted>{t(exercise.type)}</Text>
        <div className="flex items-center gap-sm">
          <Heading level={2} lang={isMeaning ? language.code : undefined}>
            {exercise.prompt}
          </Heading>
          {isMeaning && exercise.audioUrl && (
            <PlayButton
              url={exercise.audioUrl}
              label={lesson("play", { text: exercise.prompt })}
            />
          )}
        </div>
        {exercise.type === "word" && exercise.imageUrl && (
          <Photo src={exercise.imageUrl} alt="" className="w-48" />
        )}
        {"gap" in exercise && exercise.gap && (
          <>
            <p lang={language.code} className="text-heading">
              {exercise.gap.before}
              <span className="inline-block min-w-16 border-b-2 border-primary text-center font-bold text-primary">
                {text || "\u00a0"}
              </span>
              {exercise.gap.after}
            </p>
            {"verb" in exercise.gap && exercise.gap.verb && (
              <Badge tone="primary">{t("verb", { verb: exercise.gap.verb })}</Badge>
            )}
          </>
        )}
      </div>

      {exercise.type === "choose" || isGrammar ? (
        <ChoiceField
          options={exercise.options}
          selected={text}
          answer={check ? exercise.answer : null}
          onSelect={setText}
          language={isGrammar ? language.code : undefined}
        />
      ) : exercise.type === "picture" ? (
        <PictureField
          options={exercise.options}
          selected={text}
          answer={check ? exercise.answer : null}
          onSelect={setText}
        />
      ) : exercise.type === "order" ? (
        <OrderField
          tiles={exercise.tiles}
          chosen={tiles}
          onChange={setTiles}
          disabled={check !== null}
          language={language.code}
        />
      ) : (
        <TextField
          value={text}
          onChange={setText}
          disabled={check !== null}
          language={language.code}
          extraLetters={language.extraLetters}
        />
      )}

      {check && (
        <Feedback
          check={check}
          // Options are in the learner's language, so there is nothing to play again.
          audioUrl={isMeaning ? null : exercise.audioUrl}
          language={isMeaning ? "" : language.code}
          rule={isGrammar ? exercise.rule : undefined}
          onDispute={canDispute ? () => dispute(check.expected) : undefined}
        />
      )}

      <ActionBar>
        {check ? (
          <Button
            ref={nextButton}
            type="submit"
            variant={check.verdict === "wrong" ? "primary" : "success"}
          >
            {t("next")}
          </Button>
        ) : (
          <>
            <Button type="submit" disabled={!answer}>
              {t("check")}
            </Button>
            <Button variant="ghost" onClick={giveUp}>
              {t("skip")}
            </Button>
          </>
        )}
      </ActionBar>
    </form>
  );
}
