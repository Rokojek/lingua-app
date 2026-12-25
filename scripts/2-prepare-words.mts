/**
 * Looks up every word from the unit manifests in Wiktionary data and saves
 * pronunciation, gender, forms and frequency to content/words/<target>.json.
 * Usage: npm run data:words -- es
 */
import { readUnits, wordsFile, type WordData } from "./lib/content";
import { readLines } from "./lib/lines";
import { getTarget, rawFile } from "./lib/target-language";
import { writeJson } from "./lib/write-json";

type Entry = {
  word: string;
  pos: string;
  forms?: { form: string; tags?: string[] }[];
  sounds?: { ipa?: string; tags?: string[] }[];
  senses: { tags?: string[] }[];
};

const target = getTarget();
const wanted = readUnits(target.code).flatMap((unit) =>
  unit.lessons.flatMap((lesson) => lesson.words),
);
const keyOf = (word: string, pos: string) => `${word}|${pos}`;
const wantedKeys = new Map(
  wanted.map((word) => [keyOf(word.lookup ?? word.lemma, word.pos), word]),
);
if (wantedKeys.size !== wanted.length) throw new Error("A word is taught twice.");

const ranks = new Map<string, number>();
for await (const line of readLines(rawFile(target.frequency))) {
  ranks.set(line.split(" ")[0], ranks.size + 1);
}

const found = new Map<string, WordData>();
for await (const line of readLines(rawFile(target.dictionary))) {
  const entry: Entry = JSON.parse(line);
  const key = keyOf(entry.word, entry.pos);
  // The first entry holds the main meaning, later ones are homonyms.
  const word = wantedKeys.get(key);
  if (!word || found.has(key)) continue;
  found.set(key, {
    lemma: word.lemma,
    pos: entry.pos,
    ipa: entry.sounds?.find((sound) => sound.ipa)?.ipa ?? null,
    gender: word.gender ?? genderOf(entry),
    frequencyRank: ranks.get(entry.word) ?? null,
    forms: beginnerForms(entry),
  });
}

const missing = [...wantedKeys.keys()].filter((key) => !found.has(key));
if (missing.length > 0) throw new Error(`Not in the dictionary: ${missing.join(", ")}`);

await writeJson(
  wordsFile(target.code),
  wanted.map((word) => found.get(keyOf(word.lookup ?? word.lemma, word.pos))),
);
console.log(`Saved ${found.size} words to ${wordsFile(target.code)}`);

function genderOf(entry: Entry) {
  if (entry.pos !== "noun") return null;
  // Croatian entries keep the gender next to the headword, Spanish ones in the meaning.
  const headword = entry.forms?.find(({ tags }) => tags?.includes("canonical"));
  const tags = [...(entry.senses[0]?.tags ?? []), ...(headword?.tags ?? [])];
  if (tags.includes("neuter")) return "n";
  const masculine = tags.includes("masculine");
  const feminine = tags.includes("feminine");
  if (masculine === feminine) return null; // both: "el / la estudiante"
  return masculine ? "m" : "f";
}

/** Verbs: present tense only. Other words: plural and feminine. */
function beginnerForms(entry: Entry) {
  if (target.code === "hr") return croatianForms(entry);
  const forms = new Map<string, string>();
  for (const { form: rawForm, tags = [] } of entry.forms ?? []) {
    const form = rawForm.replace(/^before a noun /, ""); // "buen", "gran"
    const useful =
      entry.pos === "verb"
        ? ["indicative", "present"].every((tag) => tags.includes(tag)) &&
          !["vos-form", "negative", "combined-form"].some((tag) => tags.includes(tag))
        : ["noun", "adj"].includes(entry.pos) &&
          tags.length > 0 &&
          tags.every((tag) =>
            ["plural", "feminine", "masculine", "singular"].includes(tag),
          );
    const reflexive = entry.pos === "verb" && form.includes(" "); // "me he"
    if (useful && !reflexive && form !== entry.word && !forms.has(form)) {
      forms.set(form, tags.filter((tag) => tag !== "informal").join(" "));
    }
  }
  return [...forms].map(([form, tags]) => ({ form, tags }));
}

/** Verbs: present tense. Other words: every case, so "kavu" is recognized as "kava". */
function croatianForms(entry: Entry) {
  const forms = new Map<string, string>();
  for (const { form: rawForm, tags = [] } of entry.forms ?? []) {
    const form = withoutToneMarks(rawForm);
    const useful =
      /^[a-zčćđšž]+$/.test(form) &&
      (entry.pos === "verb"
        ? tags.includes("present") && !tags.includes("participle")
        : tags.some((tag) => tag === "singular" || tag === "plural"));
    if (useful && form !== entry.word && !forms.has(form))
      forms.set(form, tags.join(" "));
  }
  return [...forms].map(([form, tags]) => ({ form, tags }));
}

/** Dictionaries mark tones (pȉjēm), normal spelling does not (pijem). */
function withoutToneMarks(text: string) {
  return text
    .normalize("NFD")
    .replace(/([aeiour])\p{M}+/giu, "$1")
    .normalize("NFC");
}
