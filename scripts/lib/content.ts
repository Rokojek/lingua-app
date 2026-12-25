import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { z } from "zod";

/** Text in every base language we teach from. A missing translation fails the import. */
const localized = z.object({ en: z.string().min(1), pl: z.string().min(1) });
export type BaseLanguage = keyof z.infer<typeof localized>;

const unitSchema = z.object({
  slug: z.string(),
  position: z.number().int().positive(),
  cefrLevel: z.enum(["A1", "A2", "B1", "B2", "C1", "C2"]),
  title: localized,
  grammarNote: localized,
  lessons: z.array(
    z.object({
      title: localized,
      words: z.array(
        z.object({
          lemma: z.string(),
          pos: z.string(),
          translation: localized,
          /** Other correct answers in the target language. */
          accept: z.array(z.string()).optional(),
          /** Dictionary entry, when it differs from what we teach: "zvati" for "zvati se". */
          lookup: z.string().optional(),
          /** Only for nouns whose gender is missing in the dictionary. */
          gender: z.enum(["m", "f", "n"]).optional(),
          /** A short memory hint. It can exist in one language only. */
          tip: localized.partial().optional(),
          /** The word can be shown in a picture (see content/image-picks). */
          image: z.boolean().optional(),
        }),
      ),
    }),
  ),
});
export type UnitManifest = z.infer<typeof unitSchema>;

const wordSchema = z.object({
  lemma: z.string(),
  pos: z.string(),
  ipa: z.string().nullable(),
  gender: z.enum(["m", "f", "n"]).nullable(),
  frequencyRank: z.number().nullable(),
  forms: z.array(z.object({ form: z.string(), tags: z.string() })),
});
export type WordData = z.infer<typeof wordSchema>;

/** Hand-picked sentences: edit content/picks/<target>.json to change a lesson. */
const pickSchema = z.object({
  /** Tatoeba sentence id, or any unique id for our own sentences. */
  id: z.string(),
  /** Only for our own sentences: Tatoeba ones get these from the downloaded data. */
  text: z.string().optional(),
  en: z.string().optional(),
  unit: z.string(),
  /** Lesson number inside the unit, from 1. */
  lesson: z.number().int().positive(),
  /** Our own translation, checked against the Spanish original. */
  pl: z.string().min(1),
  /** Other correct ways to say it in the target language. */
  accept: z.array(z.string()).optional(),
  /** Correct only for the English version, which often does not show gender. */
  acceptEn: z.array(z.string()).optional(),
  /** Tatoeba id of the English translation, when the automatic choice is not the best. */
  enId: z.string().optional(),
});

const sentenceSchema = pickSchema.omit({ enId: true }).extend({
  text: z.string(),
  author: z.string(),
  en: z.object({ id: z.string(), text: z.string(), author: z.string() }),
  /** Which entry of src/config/sources.ts the text comes from. */
  source: z.enum(["tatoeba", "linguaapp"]).default("tatoeba"),
});
export type SentenceData = z.input<typeof sentenceSchema>;

/** Which photo shows a word: edit content/image-picks/<target>.json to change one. */
const imagePickSchema = z.object({
  lemma: z.string(),
  pos: z.string(),
  /** What to search for on Pixabay, when the translation is too vague. */
  query: z.string().optional(),
  /** Pixabay photo id, missing until somebody looked at the photos and chose one. */
  id: z.number().optional(),
  /** "whole" shows all of a tall photo on white. By default the busiest part is kept. */
  crop: z.enum(["attention", "centre", "whole"]).default("attention"),
  /** Words whose photos could also pass for this one. Never shown together in an exercise. */
  notWith: z.array(z.string()).optional(),
});

const imageSchema = z.object({
  lemma: z.string(),
  pos: z.string(),
  url: z.string(),
  pageUrl: z.url(),
  author: z.string(),
  authorUrl: z.url(),
  notWith: z.array(z.string()),
});
export type ImageData = z.infer<typeof imageSchema>;

export function readUnits(target: string): UnitManifest[] {
  const folder = path.join("content/units", target);
  return readdirSync(folder)
    .filter((file) => file.endsWith(".json"))
    .map((file) => unitSchema.parse(readJson(path.join(folder, file))))
    .sort((a, b) => a.position - b.position);
}

export const wordsFile = (target: string) => `content/words/${target}.json`;
export const sentencesFile = (target: string) => `content/sentences/${target}.json`;
export const readWords = (target: string) =>
  z.array(wordSchema).parse(readJson(wordsFile(target)));
export const readPicks = (target: string) =>
  z.array(pickSchema).parse(readJson(`content/picks/${target}.json`));
export const readSentences = (target: string) =>
  z.array(sentenceSchema).parse(readJson(sentencesFile(target)));
export const imagesFile = (target: string) => `content/images/${target}.json`;
export const readImagePicks = (target: string) =>
  z.array(imagePickSchema).parse(readJson(`content/image-picks/${target}.json`));
export const readImages = (target: string) =>
  z.array(imageSchema).parse(readJson(imagesFile(target)));

function readJson(file: string): unknown {
  return JSON.parse(readFileSync(file, "utf8"));
}
