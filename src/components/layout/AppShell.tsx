import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronDown, Lightbulb, Map, Mic, Settings } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Flag } from "@/components/art/Flag";
import type { CourseWithUnits } from "@/lib/courses";
import { NavLinks, type NavItem } from "./NavLinks";
import { OutsideLesson } from "./OutsideLesson";

type AppShellProps = { course: CourseWithUnits; children: ReactNode };

export async function AppShell({ course, children }: AppShellProps) {
  const { slug, title, pair } = course;
  const home = `/courses/${slug}`;
  const t = await getTranslations();

  const items: NavItem[] = [
    { href: home, label: t("nav.learn"), icon: <Map aria-hidden size={24} /> },
    {
      href: `${home}/grammar`,
      label: t("nav.grammar"),
      icon: <Lightbulb aria-hidden size={24} />,
    },
    {
      href: `${home}/speaking`,
      label: t("nav.speaking"),
      icon: <Mic aria-hidden size={24} />,
    },
    {
      href: `${home}/settings`,
      label: t("nav.settings"),
      icon: <Settings aria-hidden size={24} />,
    },
  ];

  return (
    <>
      <OutsideLesson>
        <header className="border-b border-border bg-surface">
          <div className="mx-auto flex h-nav max-w-page items-center justify-between px-md md:px-lg">
            <Link href={home} className="text-heading font-extrabold">
              {t("app.name")}
            </Link>
            <div className="flex items-center gap-md">
              <NavLinks items={items} label={t("nav.label")} />
              <Link
                href={`${home}/settings`}
                aria-label={t("nav.language", { language: title })}
                className="flex min-h-11 items-center gap-sm rounded-control border-2 border-border px-sm font-bold hover:bg-surface-muted"
              >
                <Flag language={pair.targetCode} />
                {title}
                <ChevronDown aria-hidden size={20} className="text-muted" />
              </Link>
            </div>
          </div>
        </header>
      </OutsideLesson>
      <main className="mx-auto max-w-page px-md pt-lg pb-[calc(var(--spacing-nav)+var(--spacing-xl)+env(safe-area-inset-bottom))] md:px-lg lg:py-xl">
        {children}
      </main>
    </>
  );
}
