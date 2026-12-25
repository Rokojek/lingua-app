import { execFileSync } from "node:child_process";

type Part = { start: number; end: number };

/** Lowercase letters without accents, for comparing what was said. */
export const plain = (text: string) =>
  text
    .normalize("NFD")
    .toLowerCase()
    .replaceAll("đ", "d")
    .replace(/[^a-z]/g, "");

/**
 * Finds where each text is said in a recording that reads them in order. A comma can
 * split one text into parts, and the voice may repeat something, so this looks for the
 * cheapest way to give every text its parts. The result still has to be listened to.
 */
export function findTexts(file: string, texts: string[]): (Part | null)[] {
  const parts = findSpeech(file);
  const speech = (part: Part) => part.end - part.start;
  const letters = texts.reduce((sum, text) => sum + plain(text).length + 3, 0);
  const pace = parts.reduce((sum, part) => sum + speech(part), 0) / letters;
  const gapBefore = (i: number) =>
    i <= 0 || i >= parts.length ? 2 : parts[i].start - parts[i - 1].end;

  function costOf(text: string, from: number, to: number) {
    const expected = (plain(text).length + 3) * pace;
    let spoken = 0;
    let cost = 0;
    for (let i = from; i < to; i++) {
      spoken += speech(parts[i]);
      if (i > from) cost += Math.max(0, gapBefore(i) - 0.4) * 3;
    }
    const commas = (text.slice(0, -1).match(/[,.?!]/g) ?? []).length;
    cost += Math.max(0, to - from - 1 - commas) * 0.4;
    cost += Math.max(0, 0.7 - gapBefore(from)) * 3 + Math.max(0, 0.7 - gapBefore(to)) * 3;
    return cost + Math.log(spoken / expected) ** 2;
  }

  // best[t][p]: the cheapest way to say the first t texts with the first p parts.
  type Step = { cost: number; from: number; text: boolean };
  const never = { cost: Infinity, from: 0, text: false };
  const best: Step[][] = texts.map(() => []);
  best.push([]);
  for (let t = 0; t <= texts.length; t++) {
    for (let p = 0; p <= parts.length; p++) {
      let step: Step = t === 0 && p === 0 ? { ...never, cost: 0 } : never;
      const skip = p > 0 ? best[t][p - 1].cost + 2 : Infinity;
      if (skip < step.cost) step = { cost: skip, from: p - 1, text: false };
      for (let from = Math.max(0, p - 7); t > 0 && from < p; from++) {
        const cost = best[t - 1][from].cost + costOf(texts[t - 1], from, p);
        if (cost < step.cost) step = { cost, from, text: true };
      }
      best[t][p] = step;
    }
  }

  const widen = widener(file);
  const found: (Part | null)[] = texts.map(() => null);
  for (let t = texts.length, p = parts.length; t > 0 && p > 0;) {
    const { from, text, cost } = best[t][p];
    if (cost === Infinity) break;
    if (text) {
      found[--t] = widen(
        { start: parts[from].start - 0.12, end: parts[p - 1].end + 0.15 },
        { start: parts[from - 1]?.end ?? 0, end: parts[p]?.start ?? Infinity },
      );
    }
    p = from;
  }
  return found;
}

/**
 * Sounds like "s" and "ć" are too high for findSpeech. This moves the edges of a part out
 * until it is really quiet, but never into the texts around it.
 */
function widener(file: string) {
  const rate = 24_000;
  const samples = readSamples(file, rate);
  const step = 0.02;
  const isLoud = (time: number) => {
    const first = Math.max(0, Math.round(time * rate));
    const last = Math.min(samples.length / 2, first + step * rate);
    for (let i = first; i < last; i++) {
      if (Math.abs(samples.readInt16LE(i * 2)) > 200) return true;
    }
    return false;
  };
  const near = [0, 1, 2];
  return (part: Part, limits: Part): Part => {
    let { start, end } = part;
    while (start > limits.start && near.some((i) => isLoud(start - (i + 1) * step)))
      start -= step;
    while (end < limits.end && near.some((i) => isLoud(end + i * step))) end += step;
    return {
      start: Math.max(0, limits.start, start - 2 * step),
      end: Math.min(samples.length / 2 / rate, limits.end, end + 2 * step),
    };
  };
}

const readSamples = (file: string, rate: number) =>
  execFileSync(
    "ffmpeg",
    ["-v", "error", "-i", file, "-ac", "1", "-ar", `${rate}`, "-f", "s16le", "-"],
    { maxBuffer: 1e8 },
  );

/** Everything between pauses. */
function findSpeech(file: string): Part[] {
  const samples = readSamples(file, 1000);
  const parts: Part[] = [];
  for (let i = 0; i < samples.length / 2; i++) {
    if (Math.abs(samples.readInt16LE(i * 2)) < 330) continue; // quieter than -40 dB
    const time = i / 1000;
    const last = parts.at(-1);
    if (last && time - last.end < 0.3) last.end = time;
    else parts.push({ start: time, end: time });
  }
  return parts.filter(({ start, end }) => end - start > 0.05);
}
