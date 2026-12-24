import type { ReactNode } from "react";
import { clsx } from "clsx";
import { Check } from "lucide-react";

type ChoiceCardProps = {
  selected: boolean;
  icon?: ReactNode;
  children: string;
} & ({ href: string; onClick?: never } | { onClick: () => void; href?: never });

/** One big option in the settings. The check mark shows the choice, not only color. */
export function ChoiceCard({ selected, href, onClick, icon, children }: ChoiceCardProps) {
  const className = clsx(
    "flex min-h-nav items-center gap-md rounded-card border-2 px-md font-extrabold transition",
    selected
      ? "border-primary bg-primary-soft"
      : "border-border bg-surface hover:bg-surface-muted",
  );
  const content = (
    <>
      {icon}
      <span className="flex-1 text-left">{children}</span>
      {selected && <Check aria-hidden className="text-primary" />}
    </>
  );
  // A plain link loads the page anew, because the whole interface changes its language.
  return href ? (
    <a href={href} aria-current={selected ? "true" : undefined} className={className}>
      {content}
    </a>
  ) : (
    <button type="button" onClick={onClick} aria-pressed={selected} className={className}>
      {content}
    </button>
  );
}
