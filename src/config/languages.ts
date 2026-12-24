export type LanguageConfig = {
  code: string;
  name: string;
  nativeName: string;
  ttsLocale: string;
  /**
   * Accented letters that are separate letters, not accent variants.
   * Answer checking may forgive "cafe" for "café", but never "ano" for "año".
   */
  distinctLetters: string[];
  /** Words that mean something else without the accent: "tú" (you), "tu" (your). */
  meaningfulAccents: string[];
  /** Shown as buttons under text fields, for keyboards without these letters. */
  extraLetters: string[];
};

/** To add a language: add it here, then add a pair and a course in src/config/courses.ts. */
export const languages: LanguageConfig[] = [
  {
    code: "hr",
    name: "Croatian",
    nativeName: "Hrvatski",
    ttsLocale: "hr-HR",
    // "caj" for "čaj" counts, with a reminder: many keyboards lack these letters.
    distinctLetters: [],
    meaningfulAccents: [],
    extraLetters: ["č", "ć", "đ", "š", "ž"],
  },
  {
    code: "es",
    name: "Spanish",
    nativeName: "Español",
    ttsLocale: "es-ES",
    distinctLetters: ["ñ"],
    meaningfulAccents: [
      "tú",
      "él",
      "sí",
      "té",
      "mí",
      "cómo",
      "qué",
      "está",
      "estás",
      "sé",
      "dé",
      "más",
    ],
    extraLetters: ["á", "é", "í", "ó", "ú", "ñ"],
  },
  {
    code: "en",
    name: "English",
    nativeName: "English",
    ttsLocale: "en-US",
    distinctLetters: [],
    meaningfulAccents: [],
    extraLetters: [],
  },
  {
    code: "pl",
    name: "Polish",
    nativeName: "Polski",
    ttsLocale: "pl-PL",
    distinctLetters: ["ą", "ć", "ę", "ł", "ń", "ó", "ś", "ź", "ż"],
    meaningfulAccents: [],
    extraLetters: ["ą", "ć", "ę", "ł", "ń", "ó", "ś", "ź", "ż"],
  },
];

export function getLanguage(code: string) {
  const language = languages.find((candidate) => candidate.code === code);
  if (!language)
    throw new Error(`Language "${code}" is missing in src/config/languages.ts`);
  return language;
}
