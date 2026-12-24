type ProgressBarProps = {
  /** 0 to 1 */
  value: number;
  label: string;
};

export function ProgressBar({ value, label }: ProgressBarProps) {
  const percent = Math.round(Math.min(1, Math.max(0, value)) * 100);

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={percent}
      aria-valuemin={0}
      aria-valuemax={100}
      className="h-md w-full overflow-hidden rounded-pill bg-surface-muted"
    >
      <div
        className="h-full rounded-pill bg-highlight transition-all"
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}
