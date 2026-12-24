import type { ComponentProps } from "react";
import { clsx } from "clsx";

const tones = {
  plain: "size-control rounded-pill text-primary hover:bg-primary-soft",
  solid:
    "size-16 rounded-control bg-primary text-on-primary shadow-button hover:bg-primary-hover",
};

type IconButtonProps = Omit<ComponentProps<"button">, "aria-label"> & {
  /** Read by screen readers, required because there is no visible text. */
  label: string;
  tone?: keyof typeof tones;
};

export function IconButton({
  label,
  tone = "plain",
  className,
  type = "button",
  ...props
}: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={clsx(
        "inline-flex items-center justify-center transition-colors",
        tones[tone],
        "disabled:pointer-events-none disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}
