import type { ReactNode } from "react";
import { Mascot, type Mood } from "./Mascot";

/** The mascot with a speech bubble. */
export function Speech({ mood, children }: { mood?: Mood; children: ReactNode }) {
  return (
    <div className="flex items-center gap-md">
      <Mascot mood={mood} className="w-24 shrink-0" />
      <div className="relative rounded-card bg-surface px-md py-sm font-bold shadow-card before:absolute before:top-1/2 before:-left-2 before:-translate-y-1/2 before:border-8 before:border-l-0 before:border-transparent before:border-r-surface">
        {children}
      </div>
    </div>
  );
}
