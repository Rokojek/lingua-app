import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export function BackLink({ href, children }: { href: string; children: string }) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-control w-fit items-center gap-sm font-semibold text-primary hover:text-primary-hover"
    >
      <ArrowLeft aria-hidden size={20} />
      {children}
    </Link>
  );
}
