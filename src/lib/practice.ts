import { withSpanishArticle } from "./article";
import { approvedAssets, findAudio, findImage } from "./assets";
import { db } from "./db";
import {
  buildSpeaking,
  type PracticeMaterial,
  type PracticeWord,
} from "./exercises/build-exercises";
import { getTalks, getTopic, toGrammarQuestions } from "./grammar";
import { getUnit } from "./lessons";

type Place = [courseSlug: string, unitSlug: string, position: number];

/** Every sentence of one lesson, to be said aloud. Conversations come last. */
export async function getSpeaking(...place: Place) {
  const found = await getMaterial(...place);
  if (!found) return null;
  const { material, ...lesson } = found;
  const { others, replies } = buildSpeaking(material);
  return { ...lesson, exercises: [...others, ...replies] };
}

/** Everything needed to build exercises for one lesson. */
export async function getMaterial(...[courseSlug, unitSlug, position]: Place) {
  const unit = await getUnit(courseSlug, unitSlug);
  const lesson = unit?.lessons.find((candidate) => candidate.position === position);
  if (!unit || !lesson) return null;

  const { baseCode, targetCode } = unit.course.pair;
  const acceptedAnswers = { where: { OR: [{ baseCode: null }, { baseCode }] } };
  const lexemeInclude = {
    assets: approvedAssets,
    acceptedAnswers,
    forms: true,
    translations: { where: { languageCode: baseCode }, orderBy: { position: "asc" } },
  } as const;

  const [items, known] = await Promise.all([
    db.lessonItem.findMany({
      where: { lessonId: lesson.id },
      orderBy: { position: "asc" },
      include: {
        lexeme: { include: lexemeInclude },
        sentence: {
          include: {
            assets: approvedAssets,
            acceptedAnswers,
            linksFrom: {
              where: { to: { languageCode: baseCode } },
              include: { to: true },
            },
          },
        },
      },
    }),
    // Words from this unit and the ones before it.
    db.lexeme.findMany({
      where: {
        lessonItems: {
          some: {
            lesson: {
              unit: { courseId: unit.courseId, position: { lte: unit.position } },
            },
          },
        },
      },
      include: lexemeInclude,
    }),
  ]);

  const toWord = (lexeme: (typeof known)[number]): PracticeWord => {
    const image = findImage(lexeme.assets);
    const text = targetCode === "es" ? withSpanishArticle(lexeme) : lexeme.lemma;
    return {
      id: lexeme.id,
      lemma: lexeme.lemma,
      text,
      partOfSpeech: lexeme.partOfSpeech,
      translation: lexeme.translations.map((translation) => translation.text).join(", "),
      forms: lexeme.forms.map(({ form }) => form),
      accepted: [
        // "el / la estudiante": both articles are fine.
        ...(text.startsWith("el / la ")
          ? [`el ${lexeme.lemma}`, `la ${lexeme.lemma}`]
          : []),
        ...lexeme.acceptedAnswers.map((answer) => answer.text),
      ],
      audioUrl: findAudio(lexeme.assets),
      image: image ? { url: image.url, notWith: image.notWith?.split("|") ?? [] } : null,
    };
  };

  const place = { target: targetCode, unit: unitSlug, lesson: position };
  const topic = getTopic(place);
  const talks = getTalks(place);
  const cues = talks.map(({ cue }) => cue);
  const cueSentences = await db.sentence.findMany({
    where: { languageCode: targetCode, text: { in: cues } },
    include: {
      assets: approvedAssets,
      linksFrom: { where: { to: { languageCode: baseCode } }, include: { to: true } },
    },
  });
  const toCue = (text: string) => {
    const sentence = cueSentences.find((candidate) => candidate.text === text);
    const greeting = known.find(({ lemma }) => lemma === text);
    return {
      text: sentence ? text : `${text[0].toUpperCase()}${text.slice(1)}!`,
      translation:
        sentence?.linksFrom[0]?.to.text ?? greeting?.translations[0]?.text ?? "",
      audioUrl: findAudio((sentence ?? greeting)?.assets ?? []),
    };
  };

  const material: PracticeMaterial = {
    grammar: topic && toGrammarQuestions(topic, baseCode),
    talks: talks.map(({ cue, reply, free }) => ({ cue: toCue(cue), reply, free })),
    words: items.flatMap(({ lexeme }) => (lexeme ? toWord(lexeme) : [])),
    knownWords: known.map(toWord),
    sentences: items.flatMap(({ sentence }) =>
      sentence
        ? {
            id: sentence.id,
            text: sentence.text,
            translation: sentence.linksFrom[0]?.to.text ?? "",
            accepted: sentence.acceptedAnswers.map((answer) => answer.text),
            audioUrl: findAudio(sentence.assets),
          }
        : [],
    ),
  };
  return { unit, position, title: lesson.title, material };
}
