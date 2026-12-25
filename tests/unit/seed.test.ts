import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import Database from "better-sqlite3";
import { afterAll, beforeAll, expect, it } from "vitest";
import { sources } from "@/config/sources";
import type { PrismaClient } from "@/generated/prisma/client";
import { createPrisma } from "@/lib/create-prisma";
import { mainVoice, voicesOf } from "@/config/voices";
import { readUnits } from "../../scripts/lib/content";
import { seedEverything } from "../../prisma/seed-everything";

const folder = mkdtempSync(path.join(tmpdir(), "lingua-test-"));
const file = path.join(folder, "test.db");
let db: PrismaClient;

beforeAll(() => {
  const sqlite = new Database(file);
  const migrations = path.resolve("prisma/migrations");
  for (const entry of readdirSync(migrations, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      sqlite.exec(
        readFileSync(path.join(migrations, entry.name, "migration.sql"), "utf8"),
      );
    }
  }
  sqlite.close();
  db = createPrisma(`file:${file}`);
});

afterAll(async () => {
  await db.$disconnect();
  rmSync(folder, { recursive: true });
});

beforeAll(async () => {
  // Twice, because running the seed again must not duplicate or break anything.
  await seedEverything(db, "test-user");
  await seedEverything(db, "test-user");
}, 60_000);

it("starts with Croatian from Polish and offers every course", async () => {
  const enrollments = await db.enrollment.findMany({
    orderBy: { startedAt: "desc" },
    include: { course: true },
  });
  expect(enrollments.map(({ course }) => course.slug)).toEqual([
    "hr-from-pl",
    "hr-from-en",
    "es-from-en",
    "es-from-pl",
  ]);
  expect(await db.source.count()).toBe(sources.length);
});

it("gives every course twelve units with words and sentences in each lesson", async () => {
  const courses = await db.course.findMany({
    include: { units: { include: { lessons: { include: { items: true } } } } },
  });
  for (const { units } of courses) {
    expect(units).toHaveLength(12);
    for (const { items } of units.flatMap((unit) => unit.lessons)) {
      expect(items.filter((item) => item.lexemeId).length).toBeGreaterThanOrEqual(7);
      expect(items.filter((item) => item.sentenceId).length).toBeGreaterThanOrEqual(5);
    }
  }
});

it("has translations and a recording for every word and sentence", async () => {
  const lexemes = await db.lexeme.findMany({
    include: { translations: true, assets: true },
  });
  const sentences = await db.sentence.findMany({
    where: { linksFrom: { some: {} } },
    include: { linksFrom: { include: { to: true } }, assets: true },
  });
  const languagesOf = [
    ...lexemes.map((lexeme) => lexeme.translations.map((t) => t.languageCode)),
    ...sentences.map((sentence) =>
      sentence.linksFrom.map((link) => link.to.languageCode),
    ),
  ];
  for (const codes of languagesOf) expect(codes.sort()).toEqual(["en", "pl"]);

  for (const { languageCode, assets } of [...lexemes, ...sentences]) {
    const voices = assets.flatMap(({ kind, voice }) => (kind === "audio" ? [voice] : []));
    const expected: (string | null)[] = voicesOf(languageCode);
    // The other voices may come later, but nothing stays silent.
    expect(voices).toContain(expected.length > 0 ? mainVoice : null);
    if (expected.length > 0) expect(expected).toEqual(expect.arrayContaining(voices));
    for (const { url } of assets) {
      expect(existsSync(path.join("public", url))).toBe(true);
    }
  }
});

it("has one photo for every word marked as easy to show", async () => {
  const marked = ["es", "hr"]
    .flatMap(readUnits)
    .flatMap((unit) => unit.lessons.flatMap((lesson) => lesson.words))
    .filter(({ image }) => image)
    .map(({ lemma }) => lemma);
  const photos = await db.asset.findMany({
    where: { kind: "image" },
    include: { lexeme: true },
  });
  expect(photos.map(({ lexeme }) => lexeme?.lemma).sort()).toEqual(marked.sort());
});

it("only uses licenses that allow commercial use and credits every author", async () => {
  const items = [...(await db.sentence.findMany()), ...(await db.asset.findMany())];
  for (const { license, author } of items) {
    expect(license).not.toMatch(/NC/);
    expect(author).toBeTruthy();
  }
});
