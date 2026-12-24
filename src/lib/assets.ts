/** Everything the learner may see or hear. Pass it as `include: { assets }`. */
export const approvedAssets = { where: { status: "approved" } } as const;

export const findImage = <T extends { kind: string }>(assets: T[]) =>
  assets.find((asset) => asset.kind === "image");

/** Addresses of one text read by every voice of the language. */
export type Recording = Record<string, string>;

export function findAudio(
  assets: { kind: string; voice: string | null; url: string }[],
): Recording | null {
  const recordings = assets.filter(({ kind }) => kind === "audio");
  if (recordings.length === 0) return null;
  return Object.fromEntries(recordings.map(({ voice, url }) => [voice ?? "only", url]));
}
