/** Colors of an answer to pick: before checking, right and wrong. */
export function optionStyle(option: string, selected: string, answer: string | null) {
  if (answer === option) return "border-success bg-success-soft text-success";
  if (option !== selected) {
    return "border-border-strong bg-surface enabled:hover:bg-surface-muted";
  }
  return answer === null
    ? "border-primary bg-primary-soft text-primary"
    : "border-danger bg-danger-soft text-danger";
}
