/**
 * Downloads the open datasets and the text-to-speech voice into data/raw.
 * Files that already exist are skipped, so it is safe to run again.
 * Usage: npm run data:download -- hr
 */
import { createWriteStream, existsSync, mkdirSync, renameSync } from "node:fs";
import path from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import type { ReadableStream } from "node:stream/web";
import { getTarget } from "./lib/target-language";

const RAW = "data/raw";
const { dictionary, frequency, voice, tatoeba, tatoebaCode } = getTarget();

const urls = [
  dictionary,
  frequency,
  ...(voice ? [voice, `${voice}.json`] : []),
  `${tatoeba}/${tatoebaCode}/${tatoebaCode}_sentences_detailed.tsv.bz2`,
  `${tatoeba}/${tatoebaCode}/${tatoebaCode}-eng_links.tsv.bz2`,
  `${tatoeba}/eng/eng_sentences_detailed.tsv.bz2`,
  "https://downloads.tatoeba.org/exports/user_languages.tar.bz2",
];

async function download(url: string) {
  const file = path.join(RAW, path.basename(url));
  if (existsSync(file)) return console.log(`skip  ${file}`);
  const response = await fetch(url);
  if (!response.ok || !response.body) throw new Error(`${response.status} ${url}`);
  // A half-finished download never looks like a complete file.
  await pipeline(
    Readable.fromWeb(response.body as ReadableStream),
    createWriteStream(`${file}.part`),
  );
  renameSync(`${file}.part`, file);
  console.log(`saved ${file}`);
}

mkdirSync(RAW, { recursive: true });
const results = await Promise.allSettled(urls.map(download));
for (const result of results) {
  if (result.status === "rejected") {
    console.error(result.reason);
    process.exitCode = 1;
  }
}
