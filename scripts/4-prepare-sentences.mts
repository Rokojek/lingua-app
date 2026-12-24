/**
 * Turns content/picks/<target>.json into content/sentences/<target>.json by adding
 * the original text, an English translation and the authors from Tatoeba.
 * Usage: npm run data:sentences -- es
 */
import { readFileSync } from "node:fs";
import { readPicks, sentencesFile, type SentenceData } from "./lib/content";
import { readLines } from "./lib/lines";
import { getTarget } from "./lib/target-language";
import { writeJson } from "./lib/write-json";

const target = getTarget();
const raw = `data/raw/${target.tatoebaCode}`;
const picks = readPicks(target.code);
if (new Set(picks.map((pick) => pick.id)).size !== picks.length) {
  throw new Error("A sentence is picked twice.");
}
const pickedIds = new Set(picks.filter((pick) => !pick.text).map((pick) => pick.id));

const linksOf = new Map<string, string[]>();
if (pickedIds.size > 0)
  for await (const line of readLines(`${raw}-eng_links.tsv`)) {
    const [from, to] = line.split("\t");
    if (pickedIds.has(from)) linksOf.set(from, [...(linksOf.get(from) ?? []), to]);
  }

type Row = { id: string; text: string; author: string };
async function readRows(file: string, ids: Set<string>) {
  const rows = new Map<string, Row>();
  if (ids.size === 0) return rows;
  for await (const line of readLines(file)) {
    const [id, , text, author] = line.split("\t");
    if (ids.has(id)) rows.set(id, { id, text, author });
  }
  return rows;
}
const [originals, english] = await Promise.all([
  readRows(`${raw}_sentences_detailed.tsv`, pickedIds),
  readRows("data/raw/eng_sentences_detailed.tsv", new Set([...linksOf.values()].flat())),
]);
const englishNatives = new Set(
  readFileSync("data/raw/user_languages.csv", "utf8")
    .split("\n")
    .map((line) => line.split("\t"))
    .filter(([language, level]) => language === "eng" && level === "5")
    .map((columns) => columns[2]),
);

const sentences: SentenceData[] = picks.map(({ enId, text, en: ownEnglish, ...pick }) => {
  if (text && ownEnglish) {
    const author = "LinguaApp";
    const en = { id: `${pick.id}-en`, text: ownEnglish, author };
    return { ...pick, text, author, en, source: "linguaapp" };
  }
  const original = originals.get(pick.id);
  const options = (linksOf.get(pick.id) ?? []).flatMap((id) => english.get(id) ?? []);
  const en = enId
    ? options.find((option) => option.id === enId)
    : (options.find((option) => englishNatives.has(option.author)) ?? options[0]);
  if (!original || !en)
    throw new Error(`Sentence ${pick.id} or its translation is gone.`);
  console.log(`${pick.id} | ${original.text} | ${pick.pl} | ${en.text}`);
  if (options.length > 1) {
    console.log(
      `    ${options.map((option) => `${option.id} ${option.text}`).join(" / ")}`,
    );
  }
  return { ...pick, text: original.text, author: original.author, en };
});
await writeJson(sentencesFile(target.code), sentences);
