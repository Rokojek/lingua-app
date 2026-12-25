import Link from "next/link";
import { clsx } from "clsx";
import { Check, Star } from "lucide-react";

export type IslandState = "done" | "known" | "current" | "ahead";

type IslandProps = {
  href: string;
  title: string;
  number: number;
  state: IslandState;
  /** Read by screen readers after the title, because the icon alone says nothing. */
  stateLabel: string;
};

const markers = {
  done: "size-14 bg-success text-on-success",
  known: "size-14 bg-surface text-success",
  current: "size-16 bg-accent text-on-accent ring-8 ring-art-foam/40",
  ahead: "size-14 bg-surface text-text",
};

export function Island({ href, title, number, state, stateLabel }: IslandProps) {
  return (
    <Link
      href={href}
      aria-current={state === "current" ? "step" : undefined}
      className="group flex w-32 flex-col items-center"
    >
      <span className="relative flex w-full items-center justify-center">
        <svg viewBox="0 0 130 92" aria-hidden className="w-full">
          <ellipse cx="65" cy="60" rx="62" ry="29" className="fill-art-foam/45" />
          <path
            d="M8 58q4-26 34-28 14-14 36-8 34-2 42 28 4 26-54 27T8 58z"
            className="fill-art-sand"
          />
          <path
            d="M20 52q6-20 28-20 14-12 30-5 26 0 30 21-10 18-46 17-34 0-42-13z"
            className="fill-art-leaf"
          />
          <path d="M96 40V20M27 45V31" className="stroke-art-wood" strokeWidth="4" />
          <path d="M96 2l12 24H84zM27 17l9 18H18z" className="fill-art-pine" />
        </svg>
        <span
          className={clsx(
            "absolute flex items-center justify-center rounded-pill border-4 border-art-white text-heading font-extrabold shadow-button transition-transform group-hover:-translate-y-1",
            markers[state],
          )}
        >
          {state === "done" || state === "known" ? (
            <Check aria-hidden size={28} strokeWidth={3} />
          ) : state === "current" ? (
            <Star aria-hidden size={28} fill="currentColor" />
          ) : (
            <span aria-hidden>{number}</span>
          )}
        </span>
      </span>
      <span className="relative rounded-pill bg-surface px-md py-xs text-center font-bold group-hover:text-primary">
        {title}
        <span className="sr-only"> ({stateLabel})</span>
      </span>
    </Link>
  );
}
