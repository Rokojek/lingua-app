"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Flag } from "@/components/art/Flag";
import { Button, ButtonLink, Heading, Text } from "@/components/ui";
import { publicUrl } from "@/config/site";
import { voicesOf } from "@/config/voices";
import { updateLearner, useLearner } from "@/lib/learner";
import { ChoiceCard } from "./ChoiceCard";

export type CourseOption = {
  slug: string;
  title: string;
  base: string;
  baseName: string;
  target: string;
};

type SettingsFormProps = { active: string; courses: CourseOption[] };

export function SettingsForm({ active: activeSlug, courses }: SettingsFormProps) {
  const t = useTranslations("settings");
  const learner = useLearner();
  const [copied, setCopied] = useState(false);
  const active = courses.find(({ slug }) => slug === activeSlug)!;
  const voices = voicesOf(active.target);
  const addressOf = (slug: string) => publicUrl(`/courses/${slug}/`);

  async function sendReports() {
    const text = learner.reports
      .map(({ prompt, expected, answer }) => `${prompt} | ${expected} | ${answer}`)
      .join("\n");
    try {
      if (navigator.share) return await navigator.share({ text });
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      // The learner closed the share window.
    }
  }

  return (
    <>
      <section role="group" aria-labelledby="learn" className="flex flex-col gap-sm">
        <Heading id="learn">{t("learn")}</Heading>
        <div className="grid gap-sm sm:grid-cols-2">
          {courses
            .filter(({ base }) => base === active.base)
            .map(({ slug, title, target }) => (
              <ChoiceCard
                key={slug}
                selected={slug === activeSlug}
                href={addressOf(slug)}
                icon={<Flag language={target} className="h-8 w-12" />}
              >
                {title}
              </ChoiceCard>
            ))}
        </div>
      </section>

      <section role="group" aria-labelledby="speak" className="flex flex-col gap-sm">
        <Heading id="speak">{t("speak")}</Heading>
        <div className="grid gap-sm sm:grid-cols-2">
          {courses
            .filter(({ target }) => target === active.target)
            .map(({ slug, base, baseName }) => (
              <ChoiceCard
                key={slug}
                selected={slug === activeSlug}
                href={addressOf(slug)}
                icon={<Flag language={base} className="h-8 w-12" />}
              >
                {baseName}
              </ChoiceCard>
            ))}
        </div>
      </section>

      <section className="flex flex-col items-start gap-sm">
        <Heading>{t("level")}</Heading>
        <Text>{t("levelHelp")}</Text>
        <ButtonLink href={`/courses/${activeSlug}/placement`} variant="secondary">
          {t("checkLevel")}
        </ButtonLink>
      </section>

      {voices.length > 1 && (
        <section role="group" aria-labelledby="voice" className="flex flex-col gap-sm">
          <Heading id="voice">{t("voice")}</Heading>
          <div className="grid gap-sm sm:grid-cols-2">
            {voices.map((voice) => (
              <ChoiceCard
                key={voice}
                selected={voice === learner.voice}
                onClick={() => updateLearner({ voice })}
              >
                {t(voice)}
              </ChoiceCard>
            ))}
          </div>
        </section>
      )}

      {learner.reports.length > 0 && (
        <section className="flex flex-col items-start gap-sm">
          <Heading>{t("reports", { count: learner.reports.length })}</Heading>
          <Text>{t("reportsHelp")}</Text>
          <div className="flex flex-wrap gap-sm">
            <Button onClick={sendReports}>{t("send")}</Button>
            <Button variant="ghost" onClick={() => updateLearner({ reports: [] })}>
              {t("clear")}
            </Button>
          </div>
          <Text role="status">{copied ? t("copied") : ""}</Text>
        </section>
      )}

      <Text size="small" muted>
        {t("storage")}
      </Text>
    </>
  );
}
