import type { ReactNode } from "react";

/** The main buttons of a lesson. On phones they stay at the bottom, under the thumb. */
export function ActionBar({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col gap-sm max-md:sticky max-md:bottom-0 max-md:z-10 max-md:-mx-md max-md:bg-bg max-md:px-md max-md:pt-sm max-md:pb-[calc(var(--spacing-md)+env(safe-area-inset-bottom))]">
      {children}
    </div>
  );
}
