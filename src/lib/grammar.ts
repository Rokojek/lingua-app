import { z } from "zod";
import hrTopics from "../../content/grammar/hr.json";
import hrTalks from "../../content/talks/hr.json";

const translated = z.object({ pl: z.string().min(1), en: z.string().min(1) });

const topicSchema = z.object({
  unit: z.string(),
  lesson: z.number().int().positive(),
  title: translated,
  /** One sentence, repeated after a wrong answer. */
  rule: translated,
  /** Markdown with the rule and a table of examples. */
  note: translated,
  questions: z
    .array(
      z.object({
        /** "___" marks the missing part. */
        text: z.string().includes("___"),
        pl: z.string(),
        en: z.string(),
        answer: z.string(),
        wrong: z.array(z.string()).min(1),
      }),
    )
    .min(5),
});

const talkSchema = z.object({
  unit: z.string(),
  lesson: z.number().int().positive(),
  /** Said by the app: the text of any word or sentence in the course. */
  cue: z.string(),
  /** Said by the learner: a sentence from this lesson. */
  reply: z.string(),
  /** Words the learner may replace, like their own name. */
  free: z.array(z.string()).default([]),
});

export type GrammarTopic = z.infer<typeof topicSchema>;
export type Talk = z.infer<typeof talkSchema>;
type Base = keyof GrammarTopic["title"];
type Place = { target: string; unit: string; lesson: number };

/** Languages without grammar topics simply have no entry here. */
const topics: Record<string, GrammarTopic[] | undefined> = {
  hr: z.array(topicSchema).parse(hrTopics),
};
const talks: Record<string, Talk[] | undefined> = {
  hr: z.array(talkSchema).parse(hrTalks),
};

export const getTopics = (target: string, unit: string) =>
  (topics[target] ?? []).filter((topic) => topic.unit === unit);

export const getTopic = ({ target, unit, lesson }: Place) =>
  getTopics(target, unit).find((topic) => topic.lesson === lesson);

export const getTalks = ({ target, unit, lesson }: Place) =>
  (talks[target] ?? []).filter((talk) => talk.unit === unit && talk.lesson === lesson);

/** The questions of a topic in the learner's language, ready for buildExercises. */
export const toGrammarQuestions = (topic: GrammarTopic, base: string) =>
  topic.questions.map(({ text, answer, wrong, ...translations }) => ({
    text,
    answer,
    wrong,
    translation: translations[base as Base],
    rule: topic.rule[base as Base],
  }));

export const inBase = (text: GrammarTopic["title"], base: string) => text[base as Base];
