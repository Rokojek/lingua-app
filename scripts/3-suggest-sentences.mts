/**
 * Prints Tatoeba sentences that fit each lesson: short, written by native speakers,
 * translated to English and made of words the learner already knows.
 * The chosen ones go to content/sentences/<target>.json together with a Polish translation.
 * Usage: npm run data:suggest -- es [unit-slug]
 */
import { readFileSync } from "node:fs";
import { readUnits, readWords } from "./lib/content";
import { readLines } from "./lib/lines";
import { getTarget } from "./lib/target-language";

const MAX_WORDS = 8;
const MAX_NEW_WORDS = 1;
const PER_LESSON = 45;

const target = getTarget();
const onlyUnit = process.argv[3];
const raw = `data/raw/${target.tatoebaCode}`;
const tokenize = (text: string) => text.toLowerCase().match(/\p{L}+/gu) ?? [];

const nativeSpeakers = new Set(
  readFileSync("data/raw/user_languages.csv", "utf8")
    .split("\n")
    .map((line) => line.split("\t"))
    .filter(([language, level]) => language === target.tatoebaCode && level === "5")
    .map((columns) => columns[2]),
);
const translated = new Set<string>();
for await (const line of readLines(`${raw}-eng_links.tsv`)) {
  translated.add(line.split("\t")[0]);
}

const sentences: { id: string; text: string; tokens: string[] }[] = [];
for await (const line of readLines(`${raw}_sentences_detailed.tsv`)) {
  const [id, , text, author] = line.split("\t");
  if (!nativeSpeakers.has(author) || !translated.has(id)) continue;
  const tokens = tokenize(text);
  if (tokens.length <= MAX_WORDS) sentences.push({ id, text, tokens });
}

const formsOf = new Map(
  readWords(target.code).map((word) => [
    `${word.lemma}|${word.pos}`,
    [word.lemma, ...word.forms.map(({ form }) => form)].flatMap(tokenize),
  ]),
);
const known = new Set(target.helpers);
const used = new Set<string>();

for (const unit of readUnits(target.code)) {
  for (const [index, lesson] of unit.lessons.entries()) {
    const fresh = new Set(
      lesson.words.flatMap((word) => formsOf.get(`${word.lemma}|${word.pos}`) ?? []),
    );
    for (const form of fresh) known.add(form);

    const matches = sentences
      .filter(
        ({ id, tokens }) => !used.has(id) && tokens.some((token) => fresh.has(token)),
      )
      .map((sentence) => ({
        ...sentence,
        unknown: new Set(sentence.tokens.filter((token) => !known.has(token))).size,
      }))
      .filter(({ unknown }) => unknown <= MAX_NEW_WORDS)
      .sort((a, b) => a.unknown - b.unknown || b.tokens.length - a.tokens.length)
      .slice(0, PER_LESSON);
    for (const { id } of matches) used.add(id);

    if (onlyUnit && onlyUnit !== unit.slug) continue;
    console.log(`\n## ${unit.slug}, lesson ${index + 1}: ${lesson.title.en}`);
    for (const { id, text, unknown } of matches)
      console.log(`${id} [${unknown}] ${text}`);
  }
}
