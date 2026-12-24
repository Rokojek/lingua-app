"use client";

import { useRef } from "react";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui";

type TextFieldProps = {
  value: string;
  onChange: (value: string) => void;
  disabled: boolean;
  language: string;
  extraLetters: string[];
};

/** A text input with buttons for letters missing on most keyboards. */
export function TextField({
  value,
  onChange,
  disabled,
  language,
  extraLetters,
}: TextFieldProps) {
  const t = useTranslations("practice");
  const input = useRef<HTMLInputElement>(null);

  function insert(letter: string) {
    const field = input.current;
    if (!field) return;
    const start = field.selectionStart ?? value.length;
    const end = field.selectionEnd ?? value.length;
    onChange(value.slice(0, start) + letter + value.slice(end));
    requestAnimationFrame(() => {
      field.focus();
      field.setSelectionRange(start + letter.length, start + letter.length);
    });
  }

  return (
    <div className="flex flex-col gap-sm">
      <Input
        ref={input}
        label={t("answer")}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        readOnly={disabled}
        lang={language}
        autoFocus
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="none"
        spellCheck={false}
        enterKeyHint="done"
      />
      <div className="flex flex-wrap gap-xs">
        {extraLetters.map((letter) => (
          <button
            key={letter}
            type="button"
            disabled={disabled}
            aria-label={t("insert", { letter })}
            // Keeps the phone keyboard open.
            onPointerDown={(event) => event.preventDefault()}
            onClick={() => insert(letter)}
            className="size-11 rounded-control border border-border bg-surface font-semibold transition-colors enabled:hover:bg-surface-muted disabled:opacity-50"
          >
            {letter}
          </button>
        ))}
      </div>
    </div>
  );
}
