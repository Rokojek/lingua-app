import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { getTopics, inBase } from "@/lib/grammar";

type TopicListProps = {
  courseSlug: string;
  unitSlug: string;
  target: string;
  base: string;
};

export function TopicList({ courseSlug, unitSlug, target, base }: TopicListProps) {
  return (
    <ul className="flex flex-col gap-sm">
      {getTopics(target, unitSlug).map(({ lesson, title, rule }) => (
        <li key={lesson}>
          <Link
            href={`/courses/${courseSlug}/${unitSlug}/${lesson}/grammar`}
            className="flex items-center justify-between gap-md rounded-card border border-border bg-surface p-md shadow-card transition hover:bg-surface-muted"
          >
            <span>
              <span className="block font-extrabold">{inBase(title, base)}</span>
              <span className="text-small text-muted">{inBase(rule, base)}</span>
            </span>
            <ChevronRight aria-hidden className="shrink-0 text-primary" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
