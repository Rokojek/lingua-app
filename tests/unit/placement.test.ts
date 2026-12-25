import { expect, it } from "vitest";
import {
  answerPlacement,
  askedUnit,
  placementProgress,
  startPlacement,
} from "@/lib/exercises/placement";

const QUESTIONS = 4;

/** Takes the test as someone who answers questions from the first units only. */
function take(units: number, answers: (unit: number, question: number) => boolean) {
  let state = startPlacement(units);
  let asked = 0;
  let progress = 0;
  for (let unit = askedUnit(state); unit !== null; unit = askedUnit(state)) {
    const now = placementProgress(state, units, QUESTIONS);
    expect(now).toBeGreaterThanOrEqual(progress);
    progress = now;
    state = answerPlacement(state, answers(unit, state.right + state.wrong), QUESTIONS);
    asked++;
  }
  expect(placementProgress(state, units, QUESTIONS)).toBe(1);
  return { known: state.known, asked };
}

it.each([1, 3, 12, 26, 80])("finds every level in a course of %i units", (units) => {
  for (let level = 0; level <= units; level++) {
    const { known, asked } = take(units, (unit) => unit <= level);
    expect(known).toBe(level);
    expect(asked).toBeLessThanOrEqual(3 * Math.ceil(Math.log2(units + 1)));
  }
});

it("forgives one mistake in a unit, but not two", () => {
  expect(take(12, (_, question) => question !== 0).known).toBe(12);
  expect(take(12, (_, question) => question > 1).known).toBe(0);
});

it("starts from zero after giving up every time", () => {
  expect(take(12, () => false)).toEqual({ known: 0, asked: 6 });
});
