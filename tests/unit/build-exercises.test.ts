import { describe, expect, it } from "vitest";
import { getLanguage } from "@/config/languages";
import { buildExercises, type PracticeWord } from "@/lib/exercises/build-exercises";
import { buildPlacementSets, seededRandom } from "@/lib/exercises/build-placement";
import { getTalks, getTopic, toGrammarQuestions } from "@/lib/grammar";
import { checkAnswer, toWords } from "@/lib/exercises/check-answer";
import {
  readImages,
  readSentences,
  readUnits,
  readWords,
} from "../../scripts/lib/content";

describe.each(["hr", "es"])("%s", (target) => {
  const language = getLanguage(target);
  const details = readWords(target);
  const images = readImages(target);
  const sentences = readSentences(target);
  const units = readUnits(target);

  const toWord = (word: (typeof units)[number]["lessons"][number]["words"][number]) => {
    const { forms } = details.find((d) => d.lemma === word.lemma && d.pos === word.pos)!;
    return {
      id: `${word.lemma}|${word.pos}`,
      lemma: word.lemma,
      text: word.lemma,
      partOfSpeech: word.pos,
      translation: word.translation.pl,
      forms: forms.map(({ form }) => form),
      accepted: word.accept ?? [],
      audioUrl: null,
      image: images.find((i) => i.lemma === word.lemma && i.pos === word.pos) ?? null,
    } satisfies PracticeWord;
  };

  const topicOf = (unit: string, lesson: number) => {
    const topic = getTopic({ target, unit, lesson });
    return topic && toGrammarQuestions(topic, "pl");
  };
  const talksOf = (unit: string, lesson: number) =>
    getTalks({ target, unit, lesson }).map(({ cue, reply, free }) => ({
      cue: { text: cue, translation: "", audioUrl: null },
      reply,
      free,
    }));

  // The real content, so a badly chosen word or sentence fails here.
  const lessons = units.flatMap((unit) =>
    unit.lessons.map((lesson, index) => ({
      name: `${unit.slug}/${index + 1}`,
      material: {
        grammar: topicOf(unit.slug, index + 1),
        talks: talksOf(unit.slug, index + 1),
        words: lesson.words.map(toWord),
        knownWords: units
          .filter((other) => other.position <= unit.position)
          .flatMap((other) => other.lessons.flatMap((l) => l.words.map(toWord))),
        sentences: sentences
          .filter((s) => s.unit === unit.slug && s.lesson === index + 1)
          .map((s) => ({
            id: s.id,
            text: s.text,
            translation: s.pl,
            accepted: s.accept ?? [],
            audioUrl: null,
          })),
      },
    })),
  );

  it.each(units.map(({ slug }) => slug))("has placement questions for %s", (slug) => {
    const materials = lessons
      .filter(({ name }) => name.startsWith(`${slug}/`))
      .map(({ material }) => material);
    const build = () => buildPlacementSets(materials, seededRandom(slug));
    const sets = build();
    expect(sets).toEqual(build()); // the app can be rebuilt without changes
    expect(sets).toHaveLength(materials.length);
    for (const set of sets) {
      expect(set.map(({ type }) => type)).toEqual([
        expect.stringMatching(/choose|picture/),
        "word",
        "order",
        "gap",
      ]);
      const asked = set.map(({ lexemeId, sentenceId }) => lexemeId ?? sentenceId);
      expect(new Set(asked).size).toBe(4);
    }
  });

  describe.each(lessons)("$name", ({ material }) => {
    // Many shuffles, because every run picks different exercises.
    const runs = Array.from({ length: 30 }, () => buildExercises(material));

    it("asks about every word and sentence exactly once", () => {
      const expected = [...material.words, ...material.sentences]
        .map(({ id }) => id)
        .sort();
      for (const exercises of runs) {
        const written = exercises.filter((e) => e.type !== "say" && e.type !== "grammar");
        expect(written.map((e) => e.lexemeId ?? e.sentenceId).sort()).toEqual(expected);
      }
    });

    it("ends with speaking and practices the grammar rule", () => {
      for (const exercises of runs) {
        const types = exercises.map(({ type }) => type);
        const spoken = types.filter((type) => type === "say").length;
        expect(spoken).toBeGreaterThanOrEqual(2);
        expect(types.slice(-spoken).every((type) => type === "say")).toBe(true);
        expect(types.filter((type) => type === "grammar")).toHaveLength(
          material.grammar ? 3 : 0,
        );
      }
    });

    it("can always be solved", () => {
      for (const exercise of runs.flat()) {
        if (exercise.type === "picture") {
          const shown = exercise.options.map((url) =>
            images.find((image) => image.url === url)!,
          );
          const right = shown.find(({ url }) => url === exercise.answer)!;
          expect(new Set(shown).size).toBe(4);
          for (const other of shown) {
            expect(right.notWith).not.toContain(other.lemma);
            expect(other.notWith).not.toContain(right.lemma);
          }
          continue;
        }
        if (exercise.type === "say") continue;
        if (exercise.type === "grammar") {
          expect(exercise.options).toContain(exercise.answer);
          continue;
        }
        if (exercise.type === "choose") {
          expect(new Set(exercise.options).size).toBe(4);
          expect(exercise.options).toContain(exercise.answer);
          continue;
        }
        for (const answer of exercise.accepted) {
          expect(checkAnswer(answer, exercise.accepted, language).verdict).toBe(
            "correct",
          );
        }
        if (exercise.type === "order") {
          const tiles = [...exercise.tiles];
          for (const word of toWords(exercise.accepted[0])) {
            expect(tiles).toContain(word);
            tiles.splice(tiles.indexOf(word), 1);
          }
          expect(tiles).toHaveLength(2);
        }
        if (exercise.type === "gap" && exercise.gap) {
          const { before, after, verb } = exercise.gap;
          const sentence = material.sentences.find(
            ({ id }) => id === exercise.sentenceId,
          )!;
          expect(before + exercise.accepted[0] + after).toBe(sentence.text);
          expect(verb).not.toBe(exercise.accepted[0]); // the hint is not the answer
        }
      }
    });
  });
});
