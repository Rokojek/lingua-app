"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { clsx } from "clsx";

export type NavItem = { href: string; label: string; icon: ReactNode };

/** Bottom bar on phones, inline links in the header from the lg breakpoint up. */
export function NavLinks({ items, label }: { items: NavItem[]; label: string }) {
  const pathname = usePathname();
  // Every address starts with the map, so the more precise ones go first.
  const current = items.findLast(({ href }) => pathname.startsWith(href));

  return (
    <nav
      aria-label={label}
      className="fixed inset-x-0 bottom-0 z-10 flex border-t border-border bg-surface pb-[env(safe-area-inset-bottom)] lg:static lg:gap-sm lg:border-0"
    >
      {items.map(({ href, label, icon }) => {
        const active = href === current?.href;
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={clsx(
              "flex h-nav flex-1 flex-col items-center justify-center gap-xs text-caption font-semibold transition-colors",
              "lg:h-control lg:flex-none lg:flex-row lg:gap-sm lg:rounded-control lg:px-md lg:text-small",
              active
                ? "text-primary lg:bg-primary-soft"
                : "text-muted hover:text-text lg:hover:bg-surface-muted",
            )}
          >
            {icon}
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
