// Downloads the photos chosen in content/image-picks/<target>.json, crops them to 4:3
// and writes content/images/<target>.json with the author of each photo.
// Usage: npm run images:prepare -- es
import { existsSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import {
  imagesFile,
  readImagePicks,
  readImages,
  readUnits,
  type ImageData,
} from "./lib/content";
import { searchPhotos } from "./lib/pixabay";
import { getTarget } from "./lib/target-language";
import { writeJson } from "./lib/write-json";

const { code: target } = getTarget();
const folder = `public/media/images/${target}`;
mkdirSync(folder, { recursive: true });
mkdirSync("content/images", { recursive: true });

const words = readUnits(target).flatMap((unit) => unit.lessons.flatMap((l) => l.words));
const picks = readImagePicks(target);
const previous = existsSync(imagesFile(target)) ? readImages(target) : [];
const images: ImageData[] = [];

for (const { lemma, pos, image } of words) {
  if (!image) continue;
  const pick = picks.find((p) => p.lemma === lemma && p.pos === pos);
  if (!pick?.id) throw new Error(`No photo chosen for "${lemma}".`);

  // Named after the photo, so the address does not give away the answer.
  const url = `/media/images/${target}/${pick.id}.webp`;
  const file = path.join("public", url);
  const notWith = pick.notWith ?? [];
  const known = previous.find((candidate) => candidate.url === url);
  if (known && existsSync(file)) {
    images.push({ ...known, lemma, pos, notWith });
    continue;
  }

  const [photo] = await searchPhotos({ id: String(pick.id) });
  if (!photo) throw new Error(`Photo ${pick.id} for "${lemma}" is gone from Pixabay.`);
  const response = await fetch(photo.largeImageURL);
  if (!response.ok) throw new Error(`${response.status} for photo ${pick.id}`);
  await sharp(Buffer.from(await response.arrayBuffer()))
    .resize(480, 360, {
      ...(pick.crop === "whole"
        ? { fit: "contain", background: "white" }
        : { fit: "cover", position: pick.crop }),
    })
    // Cut-out photos have no background: they would vanish in dark mode.
    .flatten({ background: "white" })
    .webp({ quality: 78 })
    .toFile(file);
  images.push({
    lemma,
    pos,
    url,
    pageUrl: photo.pageURL,
    author: photo.user,
    authorUrl: `https://pixabay.com/users/${photo.user_id}/`,
    notWith,
  });
  console.log(lemma);
}

await writeJson(imagesFile(target), images);
// Photos nobody points to any more.
for (const file of readdirSync(folder)) {
  if (!images.some(({ url }) => url.endsWith(`/${file}`)))
    rmSync(path.join(folder, file));
}
console.log(`${images.length} photos ready.`);
