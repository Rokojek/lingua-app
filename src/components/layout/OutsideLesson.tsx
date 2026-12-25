"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/** Hides the header and navigation during a lesson or a test, so nothing distracts the learner. */
export function OutsideLesson({ children }: { children: ReactNode }) {
  const inLesson = /^\/courses\/[^/]+\/([^/]+\/\d+|placement)/.test(usePathname());
  return inLesson ? null : children;
}
