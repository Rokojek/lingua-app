import type { ComponentProps } from "react";
import { clsx } from "clsx";

const headingSizes = {
  display: "text-display",
  title: "text-title",
  heading: "text-heading",
};

type HeadingProps = ComponentProps<"h1"> & {
  /** Document level (h1, h2, h3), independent of the visual size. */
  level?: 1 | 2 | 3;
  size?: keyof typeof headingSizes;
};

export function Heading({
  level = 2,
  size = "title",
  className,
  ...props
}: HeadingProps) {
  const Tag = `h${level}` as const;
  return (
    <Tag
      className={clsx("font-extrabold text-balance", headingSizes[size], className)}
      {...props}
    />
  );
}

const textSizes = { body: "text-body", small: "text-small", caption: "text-caption" };

type TextProps = ComponentProps<"p"> & {
  size?: keyof typeof textSizes;
  muted?: boolean;
};

export function Text({ size = "body", muted, className, ...props }: TextProps) {
  return (
    <p
      className={clsx("max-w-prose", textSizes[size], muted && "text-muted", className)}
      {...props}
    />
  );
}
