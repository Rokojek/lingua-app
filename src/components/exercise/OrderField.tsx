"use client";

import { useTranslations } from "next-intl";
import { Text } from "@/components/ui";

type OrderFieldProps = {
  tiles: string[];
  /** Indexes of the used tiles, in the learner's order. */
  chosen: number[];
  onChange: (chosen: number[]) => void;
  disabled: boolean;
  language: string;
};

const tileClass =
  "min-h-11 rounded-control border border-border-strong bg-surface px-md font-semibold transition-colors enabled:hover:bg-surface-muted";

export function OrderField({
  tiles,
  chosen,
  onChange,
  disabled,
  language,
}: OrderFieldProps) {
  const t = useTranslations("practice");

  return (
    <div className="flex flex-col gap-lg" lang={language}>
      <div
        role="group"
        aria-label={t("yourSentence")}
        className="flex min-h-nav flex-wrap items-center gap-sm border-b-2 border-border-strong pb-sm"
      >
        {chosen.length === 0 && <Text muted>{t("tapWords")}</Text>}
        {chosen.map((tile) => (
          <button
            key={tile}
            type="button"
            disabled={disabled}
            onClick={() => onChange(chosen.filter((index) => index !== tile))}
            className={tileClass}
          >
            {tiles[tile]}
          </button>
        ))}
      </div>
      <div
        role="group"
        aria-label={t("availableWords")}
        className="flex flex-wrap gap-sm"
      >
        {tiles.map((word, index) => (
          <button
            key={index}
            type="button"
            disabled={disabled || chosen.includes(index)}
            onClick={() => onChange([...chosen, index])}
            // A used tile leaves an empty place, so the others do not jump around.
            className={`${tileClass} ${chosen.includes(index) ? "invisible" : ""}`}
          >
            {word}
          </button>
        ))}
      </div>
    </div>
  );
}
