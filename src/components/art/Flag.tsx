import type { ReactNode } from "react";
import { clsx } from "clsx";

const chessboard = Array.from({ length: 25 }, (_, i) => i);

/** One entry per language code. Colors are the official ones, so they are not tokens. */
const flags: Record<string, ReactNode> = {
  hr: (
    <>
      <rect width="30" height="20" fill="#fff" />
      <rect width="30" height="6.67" fill="#e5232b" />
      <rect y="13.33" width="30" height="6.67" fill="#17429a" />
      {chessboard.map((i) => (
        <rect
          key={i}
          x={11 + (i % 5) * 1.6}
          y={5.25 + Math.floor(i / 5) * 1.9}
          width="1.6"
          height="1.9"
          fill={i % 2 === 0 ? "#e5232b" : "#fff"}
        />
      ))}
    </>
  ),
  pl: (
    <>
      <rect width="30" height="10" fill="#fff" />
      <rect y="10" width="30" height="10" fill="#dc143c" />
    </>
  ),
  en: (
    <>
      <rect width="30" height="20" fill="#012169" />
      <path d="M0 0l30 20M30 0L0 20" stroke="#fff" strokeWidth="4" />
      <path d="M0 0l30 20M30 0L0 20" stroke="#c8102e" strokeWidth="1.6" />
      <path d="M15 0v20M0 10h30" stroke="#fff" strokeWidth="6.6" />
      <path d="M15 0v20M0 10h30" stroke="#c8102e" strokeWidth="4" />
    </>
  ),
  es: (
    <>
      <rect width="30" height="20" fill="#aa151b" />
      <rect y="5" width="30" height="10" fill="#f1bf00" />
    </>
  ),
};

/** Decorative: always put the language name next to it or in an aria-label. */
export function Flag({ language, className }: { language: string; className?: string }) {
  return (
    <svg
      viewBox="0 0 30 20"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
      className={clsx("h-6 w-9 shrink-0 rounded-flag ring-1 ring-border", className)}
    >
      {flags[language]}
    </svg>
  );
}
