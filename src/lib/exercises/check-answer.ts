import type { LanguageConfig } from "@/config/languages";

export type AnswerCheck = {
  verdict: "correct" | "almost" | "wrong";
  /** Why it is not a perfect answer, shown as a short explanation. */
  note: "accent" | "accentMeaning" | "typo" | null;
  /** The correct answer closest to what the learner wrote. */
  expected: string;
};

type Rules = Pick<LanguageConfig, "distinctLetters" | "meaningfulAccents">;

/** Typos are forgiven only in longer words. In short ones a letter changes the word. */
const MIN_TYPO_LENGTH = 5;
/** Word endings carry grammar (bebo, bebes, niño, niña), so mistakes there count. */
const ENDING_LENGTH = 2;

/** Words only: punctuation, capital letters and extra spaces never matter. */
export function toWords(text: string) {
  return (
    text
      .normalize("NFC")
      .toLowerCase()
      .match(/[\p{L}\p{N}]+/gu) ?? []
  );
}

/** Compares a typed answer with every accepted one and returns the kindest result. */
export function checkAnswer(
  input: string,
  accepted: string[],
  rules: Rules,
): AnswerCheck {
  const checks = accepted.map((expected) => compare(input, expected, rules));
  return (
    checks.find((check) => check.verdict === "correct") ??
    checks.find((check) => check.verdict === "almost") ??
    checks.find((check) => check.note === "accentMeaning") ??
    checks[0]
  );
}

function compare(input: string, expected: string, rules: Rules): AnswerCheck {
  const typed = toWords(input);
  const correct = toWords(expected);
  const wrong: AnswerCheck = { verdict: "wrong", note: null, expected };
  if (typed.length !== correct.length) return wrong;

  let note: AnswerCheck["note"] = null;
  let typos = 0;
  for (const [index, word] of correct.entries()) {
    const typedWord = typed[index];
    if (typedWord === word) continue;

    if (foldAccents(typedWord, rules) === foldAccents(word, rules)) {
      const changesMeaning =
        rules.meaningfulAccents.includes(word) ||
        rules.meaningfulAccents.includes(typedWord);
      if (changesMeaning) note = "accentMeaning";
      else note ??= "accent";
    } else if (isTypo(typedWord, word, rules)) {
      typos += 1;
      if (note !== "accentMeaning") note = "typo";
    } else {
      return wrong;
    }
  }

  if (note === null) return { verdict: "correct", note, expected };
  if (note === "accentMeaning") return { ...wrong, note };
  return typos > 1 ? wrong : { verdict: "almost", note, expected };
}

/** "café" becomes "cafe" and "đ" becomes "d", but "año" keeps its ñ. */
function foldAccents(word: string, { distinctLetters }: Rules) {
  return [...word]
    .map((letter) =>
      distinctLetters.includes(letter)
        ? letter
        : letter.replace("đ", "d").normalize("NFD").replace(/\p{M}/gu, ""),
    )
    .join("");
}

function isTypo(typedWord: string, correctWord: string, rules: Rules) {
  const typed = foldAccents(typedWord, rules);
  const correct = foldAccents(correctWord, rules);
  if (correct.length < MIN_TYPO_LENGTH) return false;
  if (typed.slice(-ENDING_LENGTH) !== correct.slice(-ENDING_LENGTH)) return false;
  // "manana" for "mañana" is a different letter, not a slip of the finger.
  const { distinctLetters } = rules;
  const count = (word: string) =>
    [...word].filter((l) => distinctLetters.includes(l)).length;
  return count(typed) === count(correct) && isOneEditAway(typed, correct);
}

/** One letter added, missing, replaced, or two neighbours swapped. */
function isOneEditAway(a: string, b: string) {
  let start = 0;
  while (start < a.length && a[start] === b[start]) start++;
  const restA = a.slice(start);
  const restB = b.slice(start);
  return (
    restA.slice(1) === restB ||
    restA === restB.slice(1) ||
    restA.slice(1) === restB.slice(1) ||
    (restA[0] === restB[1] && restA[1] === restB[0] && restA.slice(2) === restB.slice(2))
  );
}
