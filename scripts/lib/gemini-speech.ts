import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { geminiModel } from "../../src/config/voices";
import { findTexts, plain } from "./split-recording";

const endpoint = "https://generativelanguage.googleapis.com/v1beta";
/** Checks every recording by writing down what it hears. */
const listenerModel = "gemini-2.5-flash";
const languages: Record<string, { name: string; accent: string }> = {
  hr: { name: "Croatian", accent: "standard Croatian pronunciation" },
  es: { name: "Spanish", accent: "standard pronunciation of Spain" },
};
const styleOf = (language: string) =>
  `a native ${languages[language].name} teacher reading a vocabulary list slowly and very clearly to beginners, ${languages[language].accent}, two seconds of complete silence after each item`;

/** The free plan allows 10 requests a day, so one request reads many texts. */
const TEXTS_PER_REQUEST = 40;

/**
 * Speaks texts with a Gemini voice. Returns one WAV file for each text, in order.
 * Files are kept in data/raw, so nothing is ever asked for twice.
 */
export async function recordWithGemini(texts: string[], voice: string, language: string) {
  // Croatian came first and has no folder of its own. Languages can share a word.
  const folder = path.join(
    ...["data/raw/speech", geminiModel, voice],
    language === "hr" ? "" : language,
  );
  mkdirSync(folder, { recursive: true });
  const nameOf = (text: string) =>
    createHash("sha1").update(text).digest("hex").slice(0, 12);
  const fileOf = (text: string) => path.join(folder, `${nameOf(text)}.wav`);
  const getMissing = () =>
    [...new Set(texts)].filter((text) => !existsSync(fileOf(text)));

  /** Cuts the texts we still need out of a long recording. */
  async function cutBatch(name: string) {
    const recording = path.join(folder, `${name}.wav`);
    const batch = JSON.parse(readFileSync(path.join(folder, `${name}.json`), "utf8"));
    const parts = findTexts(recording, batch);
    const missing = getMissing();
    const clips = (batch as string[]).flatMap((text, index) => {
      const part = parts[index];
      if (!part || !missing.includes(text)) return [];
      const file = path.join(folder, `clip-${index}.wav`);
      const cut = ["-ss", `${part.start}`, "-to", `${part.end}`, "-ac", "1", file];
      ffmpeg("-y", "-i", recording, ...cut);
      return { text, file };
    });
    if (clips.length === 0) return;
    const good = await listen(clips, language);
    for (const clip of clips) {
      if (good.has(clip)) renameSync(clip.file, fileOf(clip.text));
      else rmSync(clip.file);
    }
    console.log(`${voice}: ${good.size} of ${clips.length} saved from ${name}`);
  }

  const saved = readdirSync(folder).filter((file) => /^batch-.*\.json$/.test(file));
  for (const file of saved) await cutBatch(path.parse(file).name);

  while (getMissing().length > 0) {
    const batch = getMissing().slice(0, TEXTS_PER_REQUEST);
    // Square brackets on purpose: with <long pause> the voice reads words twice.
    const script = batch.join("\n\n[long pause]\n\n");
    const name = `batch-${nameOf(script)}`;
    if (existsSync(path.join(folder, `${name}.wav`))) {
      throw new Error(`${name}.wav is not good enough. Delete it to record it again.`);
    }
    writeFileSync(path.join(folder, `${name}.wav`), await speak(script, voice, language));
    writeFileSync(path.join(folder, `${name}.json`), JSON.stringify(batch));
    await cutBatch(name);
    await sleep(21_000); // the free plan allows 3 requests a minute
  }
  return texts.map((text) => fileOf(text));
}

type Clip = { text: string; file: string };

/**
 * Another model writes down the clips in a random order. If a clip was cut in the wrong
 * place, its text is not where we expect it, so the clip is not used.
 */
async function listen(clips: Clip[], language: string): Promise<Set<Clip>> {
  const shuffled = clips
    .map((clip) => ({ clip, order: Math.random() }))
    .sort((a, b) => a.order - b.order)
    .map(({ clip }) => clip);
  const joined = path.join(path.dirname(clips[0].file), "clip-all.mp3");
  const inputs = shuffled.flatMap(({ file }) => ["-i", file]);
  const pads = shuffled.map((_, i) => `[${i}]apad=pad_dur=1.5[a${i}]`).join(";");
  const all = shuffled.map((_, i) => `[a${i}]`).join("");
  const filter = `${pads};${all}concat=n=${shuffled.length}:v=0:a=1`;
  ffmpeg("-y", ...inputs, "-filter_complex", filter, "-b:a", "48k", joined);
  const data = readFileSync(joined).toString("base64");
  rmSync(joined);

  const reply = (await request(`models/${listenerModel}:generateContent`, {
    contents: [
      {
        parts: [
          { inlineData: { mimeType: "audio/mp3", data } },
          {
            text: `These are ${languages[language].name} words and sentences in a random order, with a pause after each. Write down exactly what you hear, one item per line, nothing else.`,
          },
        ],
      },
    ],
    generationConfig: { temperature: 0 },
  })) as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
  const heard = (reply.candidates?.[0]?.content?.parts ?? [])
    .map((part) => part.text ?? "")
    .join("")
    .split("\n")
    .filter((line) => plain(line));

  // Clips and lines are in the same order, so a match has to come after the last one.
  const good = new Set<Clip>();
  let next = 0;
  for (const clip of shuffled) {
    const nearby = heard.slice(next, next + 4);
    const offset = nearby.findIndex((line) => soundsLike(clip.text, line));
    if (offset >= 0) {
      good.add(clip);
      next += offset + 1;
    } else console.log(`  "${clip.text}" sounds like: ${nearby.join(" | ")}`);
  }
  return good;
}

/** The same letters, except for one in every six that may be misheard. */
function soundsLike(expected: string, heard: string) {
  const [a, b] = [plain(expected), plain(heard)];
  return distance(a, b) <= Math.floor(a.length / 6);
}

function ffmpeg(...args: string[]) {
  execFileSync("ffmpeg", ["-v", "error", ...args]);
}

async function speak(text: string, voice: string, language: string): Promise<Buffer> {
  const reply = (await request("interactions", {
    model: geminiModel,
    input: [
      {
        type: "user_input",
        content: [
          {
            type: "text",
            text,
            annotations: [{ type: "speech_metadata", style: styleOf(language) }],
          },
        ],
      },
    ],
    response_format: { type: "audio" },
    generation_config: { speech_config: [{ voice }] },
  })) as { steps?: { type: string; content?: { type: string; data?: string }[] }[] };
  const audio = reply.steps
    ?.filter((step) => step.type === "model_output")
    .flatMap((step) => step.content ?? [])
    .findLast((part) => part.type === "audio")?.data;
  if (!audio) throw new Error("Gemini sent no audio.");
  return Buffer.from(audio, "base64");
}

async function request(address: string, body: object): Promise<unknown> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY is missing, see README.");
  for (let attempt = 1; ; attempt++) {
    const response = await fetch(`${endpoint}/${address}`, {
      method: "POST",
      signal: AbortSignal.timeout(180_000),
      headers: { "x-goog-api-key": key, "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (response.ok) return response.json();
    const message = `Gemini ${response.status}: ${(await response.text()).slice(0, 400)}`;
    const canRetry = response.status === 429 || response.status >= 500;
    if (!canRetry || message.includes("per day") || attempt === 3)
      throw new Error(message);
    await sleep(61_000); // the free plan also has a limit per minute
  }
}

/** How many letters have to be added, removed or changed to turn a into b. */
function distance(a: string, b: string) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      const change = row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1);
      next.push(Math.min(change, row[j] + 1, next[j - 1] + 1));
    }
    row = next;
  }
  return row[b.length];
}
