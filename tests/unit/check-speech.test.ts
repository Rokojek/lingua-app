import { describe, expect, it } from "vitest";
import { checkSpeech } from "@/lib/exercises/check-speech";

const missed = (guesses: string[], expected: string, free?: string[]) =>
  checkSpeech(guesses, expected, free)
    .words.filter(({ heard }) => !heard)
    .map(({ word }) => word);

describe("checkSpeech", () => {
  it("ignores case, punctuation and marks above letters", () => {
    expect(missed(["zelis li kavu ili caj"], "Želiš li kavu ili čaj?")).toEqual([]);
    expect(missed(["dođite"], "dodite")).toEqual([]);
  });

  it("uses the best guess and shows which words are missing", () => {
    expect(
      missed(["pijem kavu", "pijem kavu s mlijekom"], "Pijem kavu s mlijekom."),
    ).toEqual([]);
    expect(missed(["pijem kavu"], "Pijem kavu s mlijekom.")).toEqual(["s", "mlijekom"]);
  });

  it("understands digits", () => {
    expect(missed(["molim 3 jabuke"], "Molim tri jabuke.")).toEqual([]);
    expect(missed(["imamo 2 psa"], "Imamo dva psa.")).toEqual([]);
  });

  it("accepts the learner's own name, but not a missing one", () => {
    expect(missed(["zovem se Marko"], "Zovem se Ana.", ["ana"])).toEqual([]);
    expect(missed(["zovem se"], "Zovem se Ana.", ["ana"])).toEqual(["ana"]);
    expect(missed(["zovem se Marko"], "Zovem se Ana.")).toEqual(["ana"]);
  });

  it("forgives one letter only in longer words", () => {
    expect(missed(["pijem kavu s mlijekon"], "Pijem kavu s mlijekom.")).toEqual([]);
    expect(missed(["pijem kava"], "Pijem kavu.")).toEqual(["kavu"]);
  });

  it("does not count one spoken word twice, and hears nothing in silence", () => {
    expect(missed(["da"], "da da")).toEqual(["da"]);
    expect(checkSpeech([], "Da, hvala.")).toMatchObject({ share: 0 });
  });
});
