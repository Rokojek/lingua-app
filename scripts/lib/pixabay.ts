import { setTimeout } from "node:timers/promises";
import { z } from "zod";

const photoSchema = z.object({
  id: z.number(),
  pageURL: z.url(),
  previewURL: z.url(),
  largeImageURL: z.url(),
  user: z.string(),
  user_id: z.number(),
  isAiGenerated: z.boolean().default(false),
});

/** Real photos only. Pixabay allows 100 requests a minute. */
export async function searchPhotos(query: Record<string, string>) {
  const key = process.env.PIXABAY_API_KEY;
  if (!key) throw new Error("Set PIXABAY_API_KEY in .env.local (free key, see README).");
  const parameters = new URLSearchParams({
    image_type: "photo",
    safesearch: "true",
    ...query,
    key,
  });
  const ask = () => fetch(`https://pixabay.com/api/?${parameters}`);
  let response = await ask();
  if (response.status === 429) {
    await setTimeout(61_000);
    response = await ask();
  }
  // The address contains the key, so it stays out of the message.
  if (!response.ok) throw new Error(`Pixabay answered ${response.status}`);
  const { hits } = z.object({ hits: z.array(photoSchema) }).parse(await response.json());
  return hits.filter((photo) => !photo.isAiGenerated);
}
