import { createHash } from "node:crypto";
import { geminiModel, geminiVoices, type VoiceId } from "../../src/config/voices";
import { withSpanishArticle } from "../../src/lib/article";

export type Speech = { text: string; kind: "word" | "sentence" };

/**
 * How long a recording should last at least, in seconds. Computer voices rush through
 * short texts, and beginners need time. Change the numbers to make everything slower.
 */
export function targetSeconds({ text, kind }: Speech) {
  return kind === "word" ? 0.35 + text.length * 0.13 : 0.4 + text.length * 0.11;
}

export function wordSpeech(
  target: string,
  word: { lemma: string; pos: string; gender: string | null; ipa: string | null },
): Speech {
  const text =
    target === "es"
      ? withSpanishArticle({ ...word, partOfSpeech: word.pos })
      : word.lemma;
  return {
    // "el / la estudiante" is read as "el estudiante, la estudiante".
    text: text.replace(/^el \/ la (.+)$/, "el $1, la $1"),
    kind: "word",
  };
}

export const sentenceSpeech = (text: string): Speech => ({ text, kind: "sentence" });

/** Named after what is said and how long: a change gets a new file, never old audio. */
export function audioUrl(target: string, speech: Speech, voice?: VoiceId) {
  const key = [
    speech.text,
    targetSeconds(speech).toFixed(2),
    ...(voice ? [geminiModel, geminiVoices[target]?.[voice]] : []),
  ].join("|");
  const hash = createHash("sha1").update(key).digest("hex").slice(0, 12);
  return `/media/audio/${target}/${voice ? `${voice}/` : ""}${hash}.mp3`;
}
