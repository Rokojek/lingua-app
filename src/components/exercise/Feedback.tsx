"use client";

import type { Recording } from "@/lib/assets";
import { useState } from "react";
import { clsx } from "clsx";
import { useTranslations } from "next-intl";
import { Mascot } from "@/components/art/Mascot";
import { PlayButton } from "@/components/lesson/PlayButton";
import { Button, Text } from "@/components/ui";
import { showWhole } from "@/lib/show-whole";
import type { AnswerCheck } from "@/lib/exercises/check-answer";

type FeedbackProps = {
  check: AnswerCheck;
  audioUrl: Recording | null;
  language: string;
  /** The grammar rule behind the answer. */
  rule?: string;
  /** Missing when there is nothing to dispute, e.g. after "I don't know". */
  onDispute?: () => void;
};

const styles = {
  correct: "bg-success-soft text-success",
  almost: "bg-warning-soft text-warning",
  wrong: "bg-danger-soft text-danger",
};

export function Feedback({ check, audioUrl, language, rule, onDispute }: FeedbackProps) {
  const t = useTranslations("practice");
  const lesson = useTranslations("lesson");
  const [disputed, setDisputed] = useState(false);
  const { verdict, note, expected } = check;

  return (
    <div
      ref={showWhole}
      role="status"
      className={clsx("rounded-card p-md max-md:scroll-mb-36", styles[verdict])}
    >
      <div className="flex items-center gap-sm">
        <Mascot
          mood={verdict === "wrong" ? "think" : "cheer"}
          className="w-20 shrink-0"
        />
        {audioUrl && (
          <PlayButton url={audioUrl} label={lesson("play", { text: expected })} />
        )}
        <div>
          <p className="text-heading font-extrabold">{t(verdict)}</p>
          {note && <Text size="small">{t(note)}</Text>}
          {verdict !== "correct" && (
            <p className="text-text">
              {t("correctAnswer")}{" "}
              <strong lang={language} className="text-heading">
                {expected}
              </strong>
            </p>
          )}
        </div>
      </div>
      {rule && verdict === "wrong" && <p className="mt-sm font-bold text-text">{rule}</p>}
      {onDispute &&
        (disputed ? (
          <Text size="small">{t("reported")}</Text>
        ) : (
          <Button
            variant="ghost"
            onClick={() => {
              setDisputed(true);
              onDispute();
            }}
          >
            {t("wasRight")}
          </Button>
        ))}
    </div>
  );
}
