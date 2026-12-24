import { toWords } from "./check-answer";

/** Speech recognition writes numbers as digits. */
const numbers: Record<string, string[]> = {
  "1": ["jedan", "jedna", "jedno", "uno", "una"],
  "2": ["dva", "dvije", "dos"],
  "3": ["tri", "tres"],
  "4": ["četiri", "cuatro"],
  "5": ["pet", "cinco"],
};

export type SpokenWord = { word: string; heard: boolean };

/**
 * Compares what the browser heard with the sentence to say. The browser offers a few
 * guesses, and the best one counts, because an accent should not cost points.
 */
export function checkSpeech(
  guesses: string[],
  expected: string,
  free: string[] = [],
): { words: SpokenWord[]; share: number } {
  const results = ["", ...guesses].map((guess) => compare(guess, expected, free));
  return results.reduce((best, result) => (result.share > best.share ? result : best));
}

function compare(guess: string, expected: string, free: string[]) {
  const left = toWords(guess);
  const words = toWords(expected).map((word) => {
    const index = left.findIndex((candidate) => sameSound(candidate, word));
    if (index >= 0) left.splice(index, 1);
    return { word, heard: index >= 0 };
  });
  // "Zovem se Marko" is as good as "Zovem se Ana": an extra word fills a free place.
  for (const result of words) {
    if (!result.heard && free.includes(result.word) && left.length > 0) {
      left.pop();
      result.heard = true;
    }
  }
  return { words, share: words.filter(({ heard }) => heard).length / words.length };
}

function sameSound(heard: string, word: string) {
  if (numbers[heard]?.includes(word)) return true;
  const [a, b] = [fold(heard), fold(word)];
  return a === b || (b.length >= 5 && isOneLetterOff(a, b));
}

/** č and ć, š and s: the browser often writes them differently. */
const fold = (word: string) =>
  word.normalize("NFD").replace(/\p{M}/gu, "").replaceAll("đ", "d");

function isOneLetterOff(a: string, b: string) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let start = 0;
  while (start < a.length && a[start] === b[start]) start++;
  const [restA, restB] = [a.slice(start), b.slice(start)];
  return (
    restA.slice(1) === restB.slice(1) ||
    restA.slice(1) === restB ||
    restA === restB.slice(1)
  );
}
