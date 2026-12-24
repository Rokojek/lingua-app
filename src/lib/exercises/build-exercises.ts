import type { Recording } from "@/lib/assets";
import { buildGrammar, type GrammarQuestion } from "./build-grammar";
import { toWords } from "./check-answer";
import { shuffle as shuffleWith } from "./shuffle";
import type { Exercise, SayExercise } from "./types";

export type PracticeWord = {
  id: string;
  lemma: string;
  /** With the article, as shown to the learner: "el pan". */
  text: string;
  partOfSpeech: string;
  translation: string;
  forms: string[];
  accepted: string[];
  audioUrl: Recording | null;
  /** `notWith`: words whose photos could be mistaken for this one. */
  image: { url: string; notWith: string[] } | null;
};

export type PracticeSentence = {
  id: string;
  text: string;
  translation: string;
  accepted: string[];
  audioUrl: Recording | null;
};

export type PracticeMaterial = {
  words: PracticeWord[];
  sentences: PracticeSentence[];
  /** All words met so far, used for wrong options and extra tiles. */
  knownWords: PracticeWord[];
  /** Questions about the grammar rule of the lesson. */
  grammar?: GrammarQuestion[];
  /** Short conversations: the app says the cue, the learner says the reply. */
  talks?: { cue: SayExercise["cue"]; reply: string; free: string[] }[];
};

const OPTION_COUNT = 4;
const EXTRA_TILES = 2;
const MIN_ORDER_WORDS = 3;
const GRAMMAR_QUESTIONS = 3;
const SPOKEN_SENTENCES = 3;

/**
 * From easy to hard: every word once, a few grammar questions, every sentence once,
 * and at the end some of the sentences again, this time aloud.
 */
export function buildExercises(
  { words, sentences, knownWords, grammar = [], talks = [] }: PracticeMaterial,
  random: () => number = Math.random,
): Exercise[] {
  const shuffle = <T>(items: T[]) => shuffleWith(items, random);

  const shuffledWords = shuffle(words);
  const half = Math.ceil(words.length / 2);
  const wordExercises = [
    ...shuffledWords.slice(0, half).map((word) => picture(word) ?? choose(word)),
    ...shuffledWords.slice(half).map(typeWord),
  ];

  const builders = [order, gap, translate];
  const sentenceExercises = shuffle(sentences).map((sentence, index) => {
    // Not every sentence fits every type, so try the planned one first.
    const planned = builders[index % builders.length];
    return planned(sentence) ?? order(sentence) ?? translate(sentence);
  });
  const difficulty = ["order", "gap", "translate"];
  sentenceExercises.sort(
    (a, b) => difficulty.indexOf(a.type) - difficulty.indexOf(b.type),
  );

  const { replies, others } = buildSpeaking({ sentences, talks });
  const repeated = shuffle(others).slice(0, SPOKEN_SENTENCES - replies.length);

  return [
    ...wordExercises,
    ...buildGrammar(grammar, random).slice(0, GRAMMAR_QUESTIONS),
    ...sentenceExercises,
    ...repeated,
    ...replies,
  ];

  function picture(word: PracticeWord): Exercise | null {
    const { image } = word;
    if (!image) return null;
    const wrong = shuffle(knownWords).flatMap((other) =>
      other.image &&
      other.id !== word.id &&
      !image.notWith.includes(other.lemma) &&
      !other.image.notWith.includes(word.lemma)
        ? other.image.url
        : [],
    );
    if (wrong.length < OPTION_COUNT - 1) return null;
    return {
      id: `picture-${word.id}`,
      type: "picture",
      lexemeId: word.id,
      audioUrl: word.audioUrl,
      prompt: word.text,
      options: shuffle([image.url, ...wrong.slice(0, OPTION_COUNT - 1)]),
      answer: image.url,
      translation: word.translation,
    };
  }

  function choose(word: PracticeWord): Exercise {
    const others = shuffle(knownWords.filter((w) => w.translation !== word.translation));
    // Wrong options of the same kind (nouns with nouns) make the choice less obvious.
    others.sort((a, b) => Number(sameKind(b)) - Number(sameKind(a)));
    const wrong = [...new Set(others.map((w) => w.translation))].slice(
      0,
      OPTION_COUNT - 1,
    );
    return {
      id: `choose-${word.id}`,
      type: "choose",
      lexemeId: word.id,
      audioUrl: word.audioUrl,
      prompt: word.text,
      options: shuffle([word.translation, ...wrong]),
      answer: word.translation,
    };
    function sameKind(other: PracticeWord) {
      return other.partOfSpeech === word.partOfSpeech;
    }
  }

  function typeWord(word: PracticeWord): Exercise {
    return {
      id: `word-${word.id}`,
      type: "word",
      lexemeId: word.id,
      audioUrl: word.audioUrl,
      prompt: word.translation,
      imageUrl: word.image?.url,
      accepted: [word.text, word.lemma, ...word.accepted],
    };
  }

  function order(sentence: PracticeSentence): Exercise | null {
    const tiles = toWords(sentence.text);
    if (tiles.length < MIN_ORDER_WORDS) return null;
    const usable = new Set([sentence.text, ...sentence.accepted].flatMap(toWords));
    const extra = shuffle(
      knownWords.map((word) => word.lemma).filter((lemma) => !/\s/.test(lemma)),
    ).filter((lemma) => !usable.has(lemma.toLowerCase()));
    return {
      id: `order-${sentence.id}`,
      type: "order",
      sentenceId: sentence.id,
      audioUrl: sentence.audioUrl,
      prompt: sentence.translation,
      tiles: shuffle([...tiles, ...extra.slice(0, EXTRA_TILES)]),
      accepted: [sentence.text, ...sentence.accepted],
    };
  }

  function gap(sentence: PracticeSentence): Exercise | null {
    const candidates = [...sentence.text.matchAll(/\p{L}+/gu)].flatMap((match) => {
      const token = match[0].toLowerCase();
      const word =
        words.find((w) => w.lemma.toLowerCase() === token && w.partOfSpeech !== "verb") ??
        words.find((w) => w.forms.includes(token));
      return word ? { match, word } : [];
    });
    // Conjugating a verb teaches the most.
    const chosen =
      candidates.find(({ word }) => word.partOfSpeech === "verb") ??
      shuffle(candidates)[0];
    if (!chosen) return null;
    const { match, word } = chosen;
    return {
      id: `gap-${sentence.id}`,
      type: "gap",
      sentenceId: sentence.id,
      audioUrl: sentence.audioUrl,
      prompt: sentence.translation,
      // Synonyms fit only where the basic form stands: "chico" for "niño".
      accepted: [
        match[0],
        ...(match[0].toLowerCase() === word.lemma ? word.accepted : []),
      ],
      gap: {
        before: sentence.text.slice(0, match.index),
        after: sentence.text.slice(match.index + match[0].length),
        verb: word.partOfSpeech === "verb" ? word.lemma : null,
      },
    };
  }

  function translate(sentence: PracticeSentence): Exercise {
    return {
      id: `translate-${sentence.id}`,
      type: "translate",
      sentenceId: sentence.id,
      audioUrl: sentence.audioUrl,
      prompt: sentence.translation,
      accepted: [sentence.text, ...sentence.accepted],
    };
  }
}

/** Replies to the mascot, and the other sentences to repeat after the recording. */
export function buildSpeaking({
  sentences,
  talks = [],
}: Pick<PracticeMaterial, "sentences" | "talks">) {
  return {
    replies: talks.flatMap(({ cue, reply, free }) => {
      const sentence = sentences.find(({ text }) => text === reply);
      return sentence ? say(sentence, cue, free) : [];
    }),
    others: sentences
      .filter(({ text }) => !talks.some(({ reply }) => reply === text))
      .map((sentence) => say(sentence)),
  };
}

function say(
  sentence: PracticeSentence,
  cue: SayExercise["cue"] = null,
  free: string[] = [],
): SayExercise {
  return {
    id: `say-${sentence.id}`,
    type: "say",
    sentenceId: sentence.id,
    audioUrl: sentence.audioUrl,
    prompt: sentence.translation,
    text: sentence.text,
    free,
    cue,
  };
}
