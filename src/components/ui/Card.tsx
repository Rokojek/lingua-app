import type { ComponentProps } from "react";
import { clsx } from "clsx";

export function Card({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={clsx(
        "rounded-card border border-border bg-surface p-lg shadow-card",
        className,
      )}
      {...props}
    />
  );
}
