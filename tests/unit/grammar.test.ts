import { describe, expect, it } from "vitest";
import { getTalks, getTopics } from "@/lib/grammar";
import { readSentences, readUnits, readWords } from "../../scripts/lib/content";

const units = readUnits("hr");
const sentences = readSentences("hr");
const lessons = units.flatMap((unit) =>
  unit.lessons.map((_, index) => ({ unit: unit.slug, lesson: index + 1 })),
);

it("has one grammar topic for every lesson", () => {
  const topics = units.flatMap(({ slug }) => getTopics("hr", slug));
  expect(topics.map(({ unit, lesson }) => ({ unit, lesson }))).toEqual(lessons);
});

describe.each(units.flatMap(({ slug }) => getTopics("hr", slug)))(
  "$title.en",
  ({ questions, note, rule }) => {
    it("has clear questions", () => {
      for (const { text, answer, wrong } of questions) {
        expect(text.split("___")).toHaveLength(2);
        expect(new Set([answer, ...wrong]).size).toBe(wrong.length + 1);
      }
      expect(new Set(questions.map((q) => q.text + q.answer)).size).toBe(
        questions.length,
      );
    });

    it("has no long dashes, which the author does not want", () => {
      const all = [...questions.flatMap((q) => [q.pl, q.en]), ...Object.values(note)];
      expect([...all, ...Object.values(rule)].join()).not.toMatch(/[–—]/);
    });
  },
);

it("conversations use sentences of the lesson and cues with a recording", () => {
  const known = [
    ...sentences.map(({ text }) => text),
    ...readWords("hr").map(({ lemma }) => lemma),
  ];
  for (const place of lessons) {
    const talks = getTalks({ target: "hr", ...place });
    const replies = sentences
      .filter(({ unit, lesson }) => unit === place.unit && lesson === place.lesson)
      .map(({ text }) => text);
    for (const { cue, reply, free } of talks) {
      expect(known).toContain(cue);
      expect(replies).toContain(reply);
      for (const word of free) expect(reply.toLowerCase()).toContain(word);
    }
  }
});
