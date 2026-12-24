import { useId, type ComponentProps } from "react";
import { clsx } from "clsx";

type InputProps = ComponentProps<"input"> & {
  label: string;
  hint?: string;
  error?: string;
};

export function Input({ label, hint, error, id, className, ...props }: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const message = error ?? hint;

  return (
    <div className="flex flex-col gap-xs">
      <label htmlFor={inputId} className="text-small font-semibold">
        {label}
      </label>
      <input
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={message ? `${inputId}-message` : undefined}
        className={clsx(
          "min-h-control w-full rounded-control border bg-surface px-md placeholder:text-muted disabled:opacity-50",
          error ? "border-danger" : "border-border-strong",
          className,
        )}
        {...props}
      />
      {message && (
        <p
          id={`${inputId}-message`}
          className={clsx("text-small", error ? "text-danger" : "text-muted")}
        >
          {message}
        </p>
      )}
    </div>
  );
}
