import { clsx } from "clsx";
import { optionStyle } from "./option-style";

type ChoiceFieldProps = {
  options: string[];
  selected: string;
  /** Set after checking: colors the right and the wrong option. */
  answer: string | null;
  onSelect: (option: string) => void;
  /** Set when the options are in the language being learned. */
  language?: string;
};

export function ChoiceField({
  options,
  selected,
  answer,
  onSelect,
  language,
}: ChoiceFieldProps) {
  return (
    <div lang={language} className="grid gap-sm md:grid-cols-2">
      {options.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={option === selected}
          disabled={answer !== null}
          onClick={() => onSelect(option)}
          className={clsx(
            "min-h-control rounded-control border px-md py-sm text-left font-semibold transition-colors",
            optionStyle(option, selected, answer),
          )}
        >
          {option}
        </button>
      ))}
    </div>
  );
}
