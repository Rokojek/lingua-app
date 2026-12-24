"use client";

import Link from "next/link";
import { Check, Mic } from "lucide-react";
import { useTranslations } from "next-intl";
import { Speech } from "@/components/art/Speech";
import { ButtonLink, Card, Heading, ProgressBar, Text } from "@/components/ui";
import { spokenKey, useLearner } from "@/lib/learner";
import type { UnitToSay } from "@/lib/speaking";

type SpeakingOverviewProps = { units: UnitToSay[]; language: string };

export function SpeakingOverview({ units, language }: SpeakingOverviewProps) {
  const t = useTranslations("speaking");
  const { spoken } = useLearner();
  const countSaid = (sentences: string[]) =>
    sentences.filter((text) => spoken.includes(spokenKey(language, text))).length;

  const lessons = units.flatMap((unit) => unit.lessons);
  const all = lessons.flatMap(({ sentences }) => sentences);
  const said = countSaid(all);
  /** The first lesson with something left to say. */
  const next = lessons.find(({ sentences }) => countSaid(sentences) < sentences.length);

  return (
    <>
      <Speech mood={next ? "happy" : "cheer"}>
        {t(!next ? "allDone" : said > 0 ? "goOn" : "intro")}
      </Speech>
      <Card className="flex flex-col gap-md">
        <Text className="text-heading font-extrabold">
          {t("said", { said, total: all.length })}
        </Text>
        <ProgressBar value={said / all.length} label={t("progress")} />
        {next && (
          <ButtonLink href={next.url} icon={<Mic aria-hidden size={24} />}>
            {t(said > 0 ? "continue" : "start")}
          </ButtonLink>
        )}
      </Card>
      {units.map((unit) => (
        <section key={unit.title} className="flex flex-col gap-sm">
          <Heading>{unit.title}</Heading>
          <ul className="flex flex-col gap-sm">
            {unit.lessons.map(({ title, url, sentences }) => {
              const count = { said: countSaid(sentences), total: sentences.length };
              return (
                <li key={url}>
                  <Link
                    href={url}
                    className="flex flex-col gap-sm rounded-card border border-border bg-surface p-md shadow-card transition hover:bg-surface-muted"
                  >
                    <span className="flex items-center justify-between gap-md">
                      <span className="font-extrabold">{title}</span>
                      <span className="flex items-center gap-xs text-small font-bold text-muted">
                        {count.said === count.total && (
                          <Check aria-hidden size={20} className="text-success" />
                        )}
                        {t("count", count)}
                      </span>
                    </span>
                    <ProgressBar
                      value={count.said / count.total}
                      label={t("lesson", { title })}
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </>
  );
}
