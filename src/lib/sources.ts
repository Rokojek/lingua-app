import { db } from "./db";

export async function getSources() {
  const [sources, rankedWords] = await Promise.all([
    db.source.findMany({
      orderBy: { name: "asc" },
      include: { _count: { select: { lexemes: true, sentences: true, assets: true } } },
    }),
    db.lexeme.count({ where: { frequencyRank: { not: null } } }),
  ]);
  return sources.map(({ _count: count, ...source }) => ({
    ...source,
    // Frequency lists only rank words that come from the dictionary.
    words: source.slug === "frequency-words" ? rankedWords : count.lexemes,
    sentences: count.sentences,
    assets: count.assets,
  }));
}

/** Every Tatoeba sentence we show, because its license asks us to credit the author. */
export async function getSentenceCredits() {
  return db.sentence.findMany({
    where: { source: { slug: "tatoeba" } },
    orderBy: { text: "asc" },
    select: { id: true, text: true, author: true, externalId: true, languageCode: true },
  });
}

/** Every photo with its author and page at the source. */
export async function getPhotoCredits() {
  return db.asset.findMany({
    where: { kind: "image", status: "approved" },
    orderBy: { lexeme: { lemma: "asc" } },
    select: {
      id: true,
      author: true,
      authorUrl: true,
      originalUrl: true,
      lexeme: { select: { lemma: true, languageCode: true } },
      source: { select: { name: true } },
    },
  });
}
