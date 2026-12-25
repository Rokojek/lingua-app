import { buildExercises, type PracticeMaterial } from "./build-exercises";
import type { WrittenExercise } from "./types";

/** Four questions about one unit, from recognising a word to using it in a sentence. */
export type PlacementSet = WrittenExercise[];

const kinds: WrittenExercise["type"][][] = [
  ["choose", "picture"],
  ["word"],
  ["order"],
  ["gap"],
];

/**
 * Several sets of questions about one unit, so taking the test again is not the same.
 * The questions of a set come from different lessons.
 */
export function buildPlacementSets(
  lessons: PracticeMaterial[],
  random: () => number,
): PlacementSet[] {
  return lessons.map((_, first) => {
    const set: PlacementSet = [];
    kinds.forEach((types, index) => {
      // Not every lesson has every kind of question, so look further if needed.
      for (let step = 0; step < lessons.length; step++) {
        const lesson = lessons[(first + index + step) % lessons.length];
        const found = buildExercises({ ...lesson, talks: [] }, random).find(
          (exercise): exercise is WrittenExercise =>
            exercise.type !== "say" &&
            types.includes(exercise.type) &&
            !set.some(({ id }) => sameItem(id, exercise.id)),
        );
        if (found) {
          set.push(found);
          return;
        }
      }
    });
    return set;
  });
}

/** "word-12" and "choose-12" ask about the same word. */
const sameItem = (a: string, b: string) =>
  a.slice(a.indexOf("-")) === b.slice(b.indexOf("-"));

/** The same numbers every time, so building the app twice gives the same files. */
export function seededRandom(text: string) {
  let state = [...text].reduce(
    (sum, letter) => Math.imul(sum ^ letter.charCodeAt(0), 16777619),
    2166136261,
  );
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}
