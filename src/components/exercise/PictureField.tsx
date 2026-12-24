import { clsx } from "clsx";
import { Check, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { Photo } from "@/components/ui";
import { optionStyle } from "./option-style";

type PictureFieldProps = {
  options: string[];
  selected: string;
  /** Set after checking: marks the right and the wrong photo. */
  answer: string | null;
  onSelect: (option: string) => void;
};

export function PictureField({ options, selected, answer, onSelect }: PictureFieldProps) {
  const t = useTranslations("practice");
  return (
    <div className="grid grid-cols-2 gap-sm md:grid-cols-4">
      {options.map((option, index) => {
        const isSelected = option === selected;
        const Mark = option === answer ? Check : answer && isSelected ? X : null;
        return (
          <button
            key={option}
            type="button"
            aria-pressed={isSelected}
            disabled={answer !== null}
            onClick={() => onSelect(option)}
            className={clsx(
              "relative rounded-card border-2 p-xs transition-colors",
              optionStyle(option, selected, answer),
            )}
          >
            {/* Naming what is in the photo would give the answer away. */}
            <Photo
              src={option}
              alt={t("photo", { number: index + 1 })}
              className="w-full"
            />
            {Mark && (
              <span className="absolute right-sm bottom-sm rounded-pill bg-surface p-xs">
                <Mark aria-hidden className="size-5" />
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
