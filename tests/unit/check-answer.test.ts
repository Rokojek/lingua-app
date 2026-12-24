import { describe, expect, it } from "vitest";
import { getLanguage } from "@/config/languages";
import { checkAnswer } from "@/lib/exercises/check-answer";

const spanish = getLanguage("es");

it.each([
  // [typed, accepted, verdict, note]
  ["la mujer come pan", ["La mujer come pan."], "correct", null],
  ["  ¿BEBES   café? ", ["¿Bebes café?"], "correct", null],
  ["Bebo agua", ["Yo bebo agua.", "Bebo agua."], "correct", null],
  ["bebes cafe", ["¿Bebes café?"], "almost", "accent"],
  ["La mujre come pan", ["La mujer come pan."], "wrong", null], // the ending is grammar
  ["la mnazana", ["la manzana"], "almost", "typo"],
  ["la manzzana", ["la manzana"], "almost", "typo"],
  ["ano", ["año"], "wrong", null],
  ["la montana", ["la montaña"], "wrong", null],
  ["tu eres mi amiga", ["Tú eres mi amiga."], "wrong", "accentMeaning"],
  ["Como estás", ["¿Cómo estás?"], "wrong", "accentMeaning"],
  ["bebo leche", ["bebe leche"], "wrong", null],
  ["la niño", ["la niña"], "wrong", null],
  ["cama", ["casa"], "wrong", null],
  ["la pan", ["el pan", "pan"], "wrong", null],
  ["mi hrmano y mi hrmana", ["mi hermano y mi hermana"], "wrong", null], // two typos
  ["", ["pan"], "wrong", null],
])("%s", (typed, accepted, verdict, note) => {
  expect(checkAnswer(typed, accepted, spanish)).toMatchObject({ verdict, note });
});

it("shows the first accepted answer when nothing matches", () => {
  expect(checkAnswer("xyz", ["el pan", "pan"], spanish).expected).toBe("el pan");
});

describe("Croatian", () => {
  const croatian = getLanguage("hr");
  it.each([
    ["caj", "čaj"],
    ["laku noc", "laku noć"],
    ["dovidenja", "doviđenja"],
    ["Zelis li caj", "Želiš li čaj?"],
  ])("accepts %s for %s with a reminder", (typed, correct) => {
    expect(checkAnswer(typed, [correct], croatian)).toMatchObject({
      verdict: "almost",
      note: "accent",
    });
  });
  it("does not accept a wrong case ending", () => {
    expect(checkAnswer("Pijem kava", ["Pijem kavu."], croatian).verdict).toBe("wrong");
  });
});
