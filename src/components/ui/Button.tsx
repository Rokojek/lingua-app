import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { clsx } from "clsx";

const variants = {
  primary: "bg-accent text-on-accent shadow-button hover:bg-accent-hover",
  success: "bg-success text-on-success shadow-button hover:opacity-90",
  secondary: "border border-border-strong bg-surface text-text hover:bg-surface-muted",
  ghost: "text-primary hover:bg-primary-soft",
  danger: "bg-danger text-on-danger hover:bg-danger-hover",
};

export type ButtonVariant = keyof typeof variants;

type StyleProps = { variant?: ButtonVariant; fullWidth?: boolean; icon?: ReactNode };
type ButtonProps = StyleProps & ComponentProps<"button">;
type ButtonLinkProps = StyleProps & ComponentProps<typeof Link>;

function buttonClass({ variant = "primary", fullWidth }: StyleProps, className?: string) {
  return clsx(
    "inline-flex min-h-control items-center justify-center gap-sm rounded-control px-lg py-sm font-extrabold transition active:translate-y-0.5",
    "disabled:pointer-events-none disabled:opacity-50",
    variants[variant],
    fullWidth && "w-full",
    className,
  );
}

export function Button({
  variant,
  fullWidth,
  icon,
  className,
  children,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClass({ variant, fullWidth }, className)}
      {...props}
    >
      {icon}
      {children}
    </button>
  );
}

/** Looks like a button, navigates like a link. */
export function ButtonLink({
  variant,
  fullWidth,
  icon,
  className,
  children,
  ...props
}: ButtonLinkProps) {
  return (
    <Link className={buttonClass({ variant, fullWidth }, className)} {...props}>
      {icon}
      {children}
    </Link>
  );
}
