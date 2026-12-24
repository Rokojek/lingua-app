import type { ReactNode } from "react";
import { clsx } from "clsx";

const tones = {
  neutral: "bg-surface-muted text-text",
  primary: "bg-primary-soft text-primary",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  danger: "bg-danger-soft text-danger",
};

export type BadgeTone = keyof typeof tones;

export function Badge({
  tone = "neutral",
  children,
}: {
  tone?: BadgeTone;
  children: ReactNode;
}) {
  return (
    <span
      className={clsx(
        "inline-flex w-fit items-center rounded-pill px-sm py-xs text-caption font-semibold",
        tones[tone],
      )}
    >
      {children}
    </span>
  );
}
