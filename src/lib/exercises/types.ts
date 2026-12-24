import type { Recording } from "@/lib/assets";

type Base = {
  id: string;
  /** What we ask about, used in answer reports. */
  lexemeId?: string;
  sentenceId?: string;
  /** Recording of the correct answer, played after checking. */
  audioUrl: Recording | null;
};

/** Pick the meaning of a word. */
export type ChooseExercise = Base & {
  type: "choose";
  prompt: string;
  options: string[];
  answer: string;
};

/** Pick the photo that shows a word. Options are image addresses. */
export type PictureExercise = Base & {
  type: "picture";
  prompt: string;
  options: string[];
  answer: string;
  translation: string;
};

/** Type a word, a missing word or a whole sentence. The first accepted answer is shown. */
export type TypeExercise = Base & {
  type: "word" | "gap" | "translate";
  prompt: string;
  accepted: string[];
  /** Only for words: a photo next to the translation. */
  imageUrl?: string | null;
  /** Only for gaps: the sentence around the missing word and the verb to conjugate. */
  gap?: { before: string; after: string; verb: string | null };
};

/** Build a sentence from shuffled words. */
export type OrderExercise = Base & {
  type: "order";
  prompt: string;
  tiles: string[];
  accepted: string[];
};

/** Pick the form that fits the sentence. Shows the rule after a mistake. */
export type GrammarExercise = Base & {
  type: "grammar";
  prompt: string;
  options: string[];
  answer: string;
  rule: string;
  gap: { before: string; after: string };
};

/** Say a sentence aloud, sometimes as a reply to something the mascot says. */
export type SayExercise = Base & {
  type: "say";
  prompt: string;
  text: string;
  /** Words the learner may replace, like their own name. */
  free: string[];
  cue: { text: string; translation: string; audioUrl: Recording | null } | null;
};

/** Everything that is checked by comparing written or picked answers. */
export type WrittenExercise =
  ChooseExercise | PictureExercise | GrammarExercise | TypeExercise | OrderExercise;

export type Exercise = WrittenExercise | SayExercise;
