const tatoeba = "https://downloads.tatoeba.org/exports/per_language";
const words =
  "https://raw.githubusercontent.com/hermitdave/FrequencyWords/master/content/2018";

/** Per-language import settings. To add a target language, add an entry here. */
const targets = {
  es: {
    dictionary:
      "https://kaikki.org/dictionary/Spanish/kaikki.org-dictionary-Spanish.jsonl.gz",
    frequency: `${words}/es/es_50k.txt`,
    tatoebaCode: "spa",
    voice:
      "https://huggingface.co/rhasspy/piper-voices/resolve/main/es/es_ES/davefx/medium/es_ES-davefx-medium.onnx",
    /** Small words allowed in sentences before they are taught. */
    helpers:
      "el la los las un una unos unas de del a al y me te le mi tu su que es".split(" "),
  },
  hr: {
    dictionary:
      "https://kaikki.org/dictionary/Serbo-Croatian/kaikki.org-dictionary-SerboCroatian.jsonl.gz",
    frequency: `${words}/hr/hr_50k.txt`,
    tatoebaCode: "hrv",
    voice: null, // spoken by Gemini, see src/config/voices.ts
    helpers: "i a to se li je sam si su moj moja moje nije nisam".split(" "),
  },
};

export function getTarget() {
  const code = process.argv[2] ?? "hr";
  if (!(code in targets)) {
    throw new Error(
      `Unknown target "${code}". Known: ${Object.keys(targets).join(", ")}`,
    );
  }
  return { code, tatoeba, ...targets[code as keyof typeof targets] };
}

/** Where scripts/1-download-data.mts saves an address. */
export const rawFile = (url: string) => `data/raw/${url.split("/").at(-1)}`;
