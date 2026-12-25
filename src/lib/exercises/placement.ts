/** One mistake can happen to anyone, two mean the unit is still new. */
const ALLOWED_MISTAKES = 1;

/**
 * Finds the last unit the learner knows. Every unit is harder than the one before, so
 * each answer sheet halves the search: 12 units need at most 4 of them.
 */
export type Placement = {
  /** Units known for sure, counted from the start of the course. */
  known: number;
  /** Units that may still turn out to be known. */
  possible: number;
  right: number;
  wrong: number;
};

export const startPlacement = (units: number): Placement => ({
  known: 0,
  possible: units,
  right: 0,
  wrong: 0,
});

/** The number of the unit to ask about now, or null when the result is ready. */
export const askedUnit = ({ known, possible }: Placement) =>
  known < possible ? Math.ceil((known + possible) / 2) : null;

export function answerPlacement(
  state: Placement,
  wasRight: boolean,
  questions: number,
): Placement {
  const unit = askedUnit(state);
  if (unit === null) return state;
  const right = state.right + Number(wasRight);
  const wrong = state.wrong + Number(!wasRight);
  if (wrong > ALLOWED_MISTAKES) {
    return { known: state.known, possible: unit - 1, right: 0, wrong: 0 };
  }
  // The rest of the questions could not change the result.
  if (right >= questions - ALLOWED_MISTAKES) {
    return { known: unit, possible: state.possible, right: 0, wrong: 0 };
  }
  return { ...state, right, wrong };
}

/** From 0 to 1, for the progress bar. */
export function placementProgress(state: Placement, units: number, questions: number) {
  const rounds = (left: number) => Math.ceil(Math.log2(left + 1));
  const all = rounds(units);
  const done = all - rounds(state.possible - state.known);
  const answered = (state.right + state.wrong) / questions;
  return all === 0 ? 1 : Math.min(1, (done + answered) / all);
}
