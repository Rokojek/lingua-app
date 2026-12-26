import { existsSync } from "node:fs";
import path from "node:path";
import { courses } from "@/config/courses";
import { sources as sourceList } from "@/config/sources";
import { geminiVoices, mainVoice, voicesOf } from "@/config/voices";
import type { Prisma } from "@/generated/prisma/client";
import {
  audioUrl,
  sentenceSpeech,
  wordSpeech,
  type Speech,
} from "../scripts/lib/audio-file";
import {
  readImages,
  readSentences,
  readUnits,
  readWords,
  type BaseLanguage,
  type ImageData,
} from "../scripts/lib/content";

type Owner = { lexemeId: string } | { sentenceId: string };

const wordKey = (lemma: string, pos: string) => `${lemma}|${pos}`;

/** Loads content/ into the database. Words and sentences are shared by all courses. */
export async function seedContent(db: Prisma.TransactionClient) {
  const sources = new Map(
    (await db.source.findMany()).map((source) => [source.slug, source]),
  );
  const sourceOf = (slug: string) => {
    const source = sources.get(slug);
    if (!source) throw new Error(`Unknown source: ${slug}`);
    return { sourceId: source.id, license: source.license };
  };

  for (const target of new Set(courses.map((course) => course.target))) {
    const units = readUnits(target);
    const lexemeIds = await seedWords(target);
    const sentenceIds = await seedSentences(target);

    for (const { slug, base } of courses.filter((course) => course.target === target)) {
      const course = await db.course.findUniqueOrThrow({ where: { slug } });
      await seedUnits(course.id, base as BaseLanguage);
    }

    async function seedUnits(courseId: string, base: BaseLanguage) {
      await db.unit.deleteMany({
        where: { courseId, slug: { notIn: units.map((unit) => unit.slug) } },
      });
      for (const unit of units) {
        const data = {
          position: unit.position,
          cefrLevel: unit.cefrLevel,
          title: unit.title[base],
          grammarNote: unit.grammarNote[base],
        };
        const { id: unitId } = await db.unit.upsert({
          where: { courseId_slug: { courseId, slug: unit.slug } },
          update: data,
          create: { courseId, slug: unit.slug, ...data },
        });
        // Lessons only group words and sentences, so they can be rebuilt freely.
        await db.lesson.deleteMany({ where: { unitId } });
        for (const [index, lesson] of unit.lessons.entries()) {
          const items = [
            ...lesson.words.map((word) => ({
              lexemeId: lexemeIds.get(wordKey(word.lemma, word.pos)),
            })),
            ...(sentenceIds.get(`${unit.slug}/${index + 1}`) ?? []).map((sentenceId) => ({
              sentenceId,
            })),
          ];
          await db.lesson.create({
            data: {
              unitId,
              position: index + 1,
              title: lesson.title[base],
              items: { create: items.map((item, i) => ({ ...item, position: i + 1 })) },
            },
          });
        }
      }
    }

    async function seedWords(languageCode: string) {
      const ids = new Map<string, string>();
      const taughtWords = new Map(
        units
          .flatMap((unit) => unit.lessons.flatMap((lesson) => lesson.words))
          .map((word) => [wordKey(word.lemma, word.pos), word]),
      );
      const images = new Map(
        readImages(languageCode).map((image) => [wordKey(image.lemma, image.pos), image]),
      );
      for (const { lemma, pos, forms, ...details } of readWords(languageCode)) {
        const taught = taughtWords.get(wordKey(lemma, pos));
        if (!taught) throw new Error(`"${lemma}" is not in any unit.`);
        const data = {
          ...details,
          ...sourceOf("wiktionary"),
          externalId: `https://en.wiktionary.org/wiki/${encodeURIComponent(lemma)}`,
          author: "Wiktionary contributors",
        };
        const key = { languageCode, lemma, partOfSpeech: pos };
        const { id: lexemeId } = await db.lexeme.upsert({
          where: { languageCode_lemma_partOfSpeech: key },
          update: data,
          create: { ...key, ...data },
        });
        ids.set(wordKey(lemma, pos), lexemeId);

        await db.lexemeForm.deleteMany({ where: { lexemeId } });
        await db.lexemeForm.createMany({
          data: forms.map((form) => ({ lexemeId, ...form })),
        });
        await db.lexemeTranslation.deleteMany({ where: { lexemeId } });
        await db.lexemeTranslation.createMany({
          data: Object.entries(taught.translation).map(([code, text]) => ({
            lexemeId,
            languageCode: code,
            text,
            tip: taught.tip?.[code as BaseLanguage],
          })),
        });
        await seedAcceptedAnswers({ lexemeId }, taught);
        await seedAudio(
          { lexemeId },
          languageCode,
          wordSpeech(languageCode, { lemma, pos, ...details }),
        );
        await seedImage(lexemeId, images.get(wordKey(lemma, pos)));
      }
      return ids;
    }

    /** Returns sentence ids grouped by "unit/lesson". */
    async function seedSentences(languageCode: string) {
      const ids = new Map<string, string[]>();
      for (const sentence of readSentences(target)) {
        const { id, unit, lesson, text, author, en, pl, source } = sentence;
        if (!units.some((u) => u.slug === unit && u.lessons.length >= lesson)) {
          throw new Error(`Sentence ${id} points to a missing lesson: ${unit}/${lesson}`);
        }
        const original = await upsertSentence(source, {
          languageCode,
          externalId: id,
          text,
          author,
        });
        const translations = [
          await upsertSentence(source, {
            languageCode: "en",
            externalId: en.id,
            text: en.text,
            author: en.author,
          }),
          await upsertSentence("linguaapp", {
            languageCode: "pl",
            externalId: `${id}-pl`,
            text: pl,
            author: "LinguaApp",
          }),
        ];
        await db.sentenceLink.deleteMany({ where: { fromId: original } });
        await db.sentenceLink.createMany({
          data: translations.map((toId) => ({ fromId: original, toId })),
        });
        await seedAcceptedAnswers({ sentenceId: original }, sentence);
        await seedAudio({ sentenceId: original }, languageCode, sentenceSpeech(text));

        const key = `${unit}/${lesson}`;
        ids.set(key, [...(ids.get(key) ?? []), original]);
      }
      return ids;
    }
  }

  await db.source.deleteMany({
    where: { slug: { notIn: sourceList.map(({ slug }) => slug) } },
  });

  async function upsertSentence(
    source: string,
    data: { languageCode: string; externalId: string; text: string; author: string },
  ) {
    const row = { ...data, ...sourceOf(source) };
    const { sourceId, externalId } = row;
    const sentence = await db.sentence.upsert({
      where: { sourceId_externalId: { sourceId, externalId } },
      update: row,
      create: row,
    });
    return sentence.id;
  }

  async function seedAcceptedAnswers(
    owner: Owner,
    { accept = [], acceptEn = [] }: { accept?: string[]; acceptEn?: string[] },
  ) {
    await db.acceptedAnswer.deleteMany({ where: owner });
    await db.acceptedAnswer.createMany({
      data: [
        ...accept.map((text) => ({ ...owner, text })),
        ...acceptEn.map((text) => ({ ...owner, text, baseCode: "en" })),
      ],
    });
  }

  async function seedImage(lexemeId: string, image?: ImageData) {
    const pixabay = sources.get("pixabay")!;
    await db.asset.deleteMany({
      where: { lexemeId, kind: "image", sourceId: pixabay.id },
    });
    if (!image) return;
    await db.asset.create({
      data: {
        lexemeId,
        ...sourceOf("pixabay"),
        kind: "image",
        mimeType: "image/webp",
        url: image.url,
        originalUrl: image.pageUrl,
        licenseUrl: pixabay.licenseUrl,
        author: image.author,
        authorUrl: image.authorUrl,
        notWith: image.notWith.join("|") || null,
        status: "approved",
      },
    });
  }

  async function seedAudio(owner: Owner, languageCode: string, speech: Speech) {
    const names = geminiVoices[languageCode];
    const source = sources.get(names ? "gemini-tts" : `piper-${languageCode}`);
    if (!source)
      throw new Error(`No voice for "${languageCode}" in src/config/sources.ts`);
    const recorded = voicesOf(languageCode).filter(
      (voice) =>
        voice === mainVoice ||
        existsSync(path.join("public", audioUrl(languageCode, speech, voice))),
    );
    await db.asset.deleteMany({ where: { ...owner, kind: "audio" } });
    await db.asset.createMany({
      data: (names ? recorded : [undefined]).map((voice) => ({
        ...owner,
        ...sourceOf(source.slug),
        kind: "audio",
        mimeType: "audio/mpeg",
        url: audioUrl(languageCode, speech, voice),
        originalUrl: source.url,
        licenseUrl: source.licenseUrl,
        author: source.name,
        voice,
        status: "approved",
      })),
    });
  }
}
