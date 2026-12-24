import { describe, expect, it } from "vitest";
import { courses, defaultCourseSlug } from "@/config/courses";
import { languages } from "@/config/languages";
import en from "../../messages/en.json";
import pl from "../../messages/pl.json";

const messages: Record<string, object> = { en, pl };

function keysOf(value: object, prefix = ""): string[] {
  return Object.entries(value).flatMap(([key, child]) =>
    typeof child === "object" ? keysOf(child, `${prefix}${key}.`) : `${prefix}${key}`,
  );
}

describe("course config", () => {
  it("only uses registered languages", () => {
    const codes = languages.map((language) => language.code);
    for (const course of courses) {
      expect(codes).toContain(course.base);
      expect(codes).toContain(course.target);
    }
  });

  it("has interface texts for every base language", () => {
    for (const course of courses) expect(messages).toHaveProperty(course.base);
  });

  it("has a valid default course", () => {
    expect(courses.map((course) => course.slug)).toContain(defaultCourseSlug);
  });
});

it("every interface language has the same keys", () => {
  for (const texts of Object.values(messages)) {
    expect(keysOf(texts).sort()).toEqual(keysOf(en).sort());
  }
});
