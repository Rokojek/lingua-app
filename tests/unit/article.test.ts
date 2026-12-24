import { expect, it } from "vitest";
import { withSpanishArticle } from "@/lib/article";

it.each([
  ["pan", "noun", "m", "/ˈpan/", "el pan"],
  ["mesa", "noun", "f", "/ˈmesa/", "la mesa"],
  ["agua", "noun", "f", "/ˈaɡwa/", "el agua"],
  ["habitación", "noun", "f", "/abitaˈθjon/", "la habitación"],
  ["estudiante", "noun", null, "/estuˈdjante/", "el / la estudiante"],
  ["comer", "verb", null, "/koˈmeɾ/", "comer"],
])("%s", (lemma, partOfSpeech, gender, ipa, expected) => {
  expect(withSpanishArticle({ lemma, partOfSpeech, gender, ipa })).toBe(expected);
});
