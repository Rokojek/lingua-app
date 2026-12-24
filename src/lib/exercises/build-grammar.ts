import { shuffle } from "./shuffle";
import type { GrammarExercise } from "./types";

export type GrammarQuestion = {
  text: string;
  translation: string;
  answer: string;
  wrong: string[];
  rule: string;
};

export function buildGrammar(
  questions: GrammarQuestion[],
  random?: () => number,
): GrammarExercise[] {
  return shuffle(questions, random).map(({ text, translation, answer, wrong, rule }) => {
    const [before, after] = text.split("___");
    return {
      id: `grammar-${text}-${answer}`,
      type: "grammar",
      audioUrl: null,
      prompt: translation,
      options: shuffle([answer, ...wrong], random),
      answer,
      rule,
      gap: { before, after },
    };
  });
}
