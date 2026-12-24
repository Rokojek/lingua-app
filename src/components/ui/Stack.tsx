import type { ComponentProps } from "react";
import { clsx } from "clsx";

const gaps = { xs: "gap-xs", sm: "gap-sm", md: "gap-md", lg: "gap-lg", xl: "gap-xl" };

type StackProps = ComponentProps<"div"> & {
  gap?: keyof typeof gaps;
  direction?: "column" | "row";
};

export function Stack({
  gap = "md",
  direction = "column",
  className,
  ...props
}: StackProps) {
  return (
    <div
      className={clsx(
        "flex",
        direction === "column" ? "flex-col" : "flex-row flex-wrap items-center",
        gaps[gap],
        className,
      )}
      {...props}
    />
  );
}
