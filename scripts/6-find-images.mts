// Downloads photo candidates from Pixabay for every word marked "image": true.
// Look through data/raw/images/<target>/<word>/, then put the chosen photo id
// in content/image-picks/<target>.json and run 7-prepare-images.
// Usage: npm run images:find -- es [word...]
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { readImagePicks, readUnits } from "./lib/content";
import { searchPhotos } from "./lib/pixabay";
import { getTarget } from "./lib/target-language";

const { code: target } = getTarget();
const only = process.argv.slice(3);
const picks = readImagePicks(target);

const words = readUnits(target)
  .flatMap((unit) => unit.lessons.flatMap((lesson) => lesson.words))
  .filter((word) => word.image && (only.length === 0 || only.includes(word.lemma)));

for (const word of words) {
  const query = picks.find(
    (pick) => pick.lemma === word.lemma && pick.pos === word.pos,
  )?.query;
  const search =
    query ??
    word.translation.en
      .replace(/^to /, "")
      .replace(/[,(].*/, "")
      .trim();
  const folder = path.join("data/raw/images", target, `${word.lemma}-${word.pos}`);
  const listFile = path.join(folder, "photos.json");
  if (
    existsSync(listFile) &&
    JSON.parse(readFileSync(listFile, "utf8")).search === search
  )
    continue;

  const photos = await searchPhotos({ q: search, per_page: "12" });
  mkdirSync(folder, { recursive: true });
  await Promise.all(
    photos.map(async (photo) => {
      const response = await fetch(photo.previewURL);
      if (!response.ok) throw new Error(`${response.status} for photo ${photo.id}`);
      writeFileSync(
        path.join(folder, `${photo.id}.jpg`),
        Buffer.from(await response.arrayBuffer()),
      );
    }),
  );
  writeFileSync(listFile, JSON.stringify({ search, ids: photos.map(({ id }) => id) }));
  console.log(`${word.lemma} (${search}): ${photos.length}`);
}
