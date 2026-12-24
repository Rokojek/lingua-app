type Noun = {
  lemma: string;
  partOfSpeech: string;
  gender: string | null;
  ipa: string | null;
};

/** "la mesa", "el agua": Spanish nouns are best learned together with their article. */
export function withSpanishArticle({ lemma, partOfSpeech, gender, ipa }: Noun) {
  if (partOfSpeech !== "noun") return lemma;
  if (gender === null) return `el / la ${lemma}`;
  // Feminine nouns that start with a stressed "a" take "el" in the singular.
  const startsWithStressedA = ipa?.startsWith("/ˈa") ?? false;
  return `${gender === "m" || startsWithStressedA ? "el" : "la"} ${lemma}`;
}
