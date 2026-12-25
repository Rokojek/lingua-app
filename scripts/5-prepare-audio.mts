/**
 * Speaks every word and sentence and saves small MP3 files to public/media/audio.
 * Croatian uses two Gemini voices, Spanish a local one (Piper), see README.
 * Existing files are kept, files no longer used are removed. Needs ffmpeg.
 * Usage: npm run data:audio -- hr [female|male]
 */
import { execFile } from "node:child_process";
import { existsSync, globSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import { config } from "dotenv";
import { geminiVoices, voicesOf } from "../src/config/voices";
import {
  audioUrl,
  sentenceSpeech,
  targetSeconds,
  wordSpeech,
  type Speech,
} from "./lib/audio-file";
import { readSentences, readWords } from "./lib/content";
import { recordWithGemini } from "./lib/gemini-speech";
import { recordWithPiper } from "./lib/piper-speech";
import { getTarget, rawFile } from "./lib/target-language";

config({ path: ".env.local", quiet: true });

/** ffmpeg slows short recordings down, but below this it sounds robotic. */
const MIN_TEMPO = { gemini: 0.8, piper: 0.6 };

const target = getTarget();
const names = geminiVoices[target.code];
const onlyVoice = process.argv[3];
const speeches = [
  ...readWords(target.code).map((word) => wordSpeech(target.code, word)),
  ...readSentences(target.code).map(({ text }) => sentenceSpeech(text)),
];
// Written like a sentence, single words sound finished instead of cut off.
const spoken = ({ text }: Speech) =>
  text[0].toUpperCase() + text.slice(1) + (/\p{P}$/u.test(text) ? "" : ".");

const run = promisify(execFile);
const temp = mkdtempSync(path.join(tmpdir(), "lingua-audio-"));
const wanted = new Set<string>();

for (const voice of names ? voicesOf(target.code) : [undefined]) {
  const fileOf = (speech: Speech) =>
    path.join("public", audioUrl(target.code, speech, voice));
  speeches.forEach((speech) => wanted.add(fileOf(speech)));

  const missing = speeches.filter((speech) => !existsSync(fileOf(speech)));
  if (missing.length === 0 || (onlyVoice && voice !== onlyVoice)) continue;
  mkdirSync(path.dirname(fileOf(missing[0])), { recursive: true });

  const texts = missing.map(spoken);
  const recordings =
    names && voice
      ? await recordWithGemini(texts, names[voice]!, target.code)
      : recordWithPiper(texts, rawFile(target.voice!), temp);

  const minTempo = names ? MIN_TEMPO.gemini : MIN_TEMPO.piper;
  const encode = async (speech: Speech, index: number) => {
    const wav = recordings[index];
    const { stdout } = await run("ffprobe", [
      ...["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", wav],
    ]);
    const tempo = Math.min(1, Math.max(minTempo, Number(stdout) / targetSeconds(speech)));
    // A moment of silence first, because some speakers swallow the start of a sound.
    const filter = `atempo=${tempo},adelay=120,apad=pad_dur=0.15`;
    await run("ffmpeg", [
      ...["-v", "error", "-y", "-i", wav, "-af", filter],
      ...["-ac", "1", "-b:a", "48k", fileOf(speech)],
    ]);
  };
  for (let index = 0; index < missing.length; index += 6) {
    await Promise.all(
      missing.slice(index, index + 6).map((speech, i) => encode(speech, index + i)),
    );
  }
  console.log(`${voice ?? "piper"}: ${missing.length} new recordings`);
}
rmSync(temp, { recursive: true });

const unused = globSync(`public/media/audio/${target.code}/**/*.mp3`).filter(
  (file) => !wanted.has(path.normalize(file)),
);
unused.forEach((file) => rmSync(file));
console.log(`${unused.length} old recordings removed, ${wanted.size} in use`);
