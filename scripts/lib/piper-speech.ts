import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";

/** The voice speaks this much slower than normal. More makes it uneven. */
const VOICE_PACE = 1.9;

/** Speaks texts with a local voice. Returns one WAV file for each text, in order. */
export function recordWithPiper(texts: string[], voiceFile: string, folder: string) {
  const python = ["Scripts/python.exe", "bin/python"]
    .map((file) => path.join("data/tools/piper", file))
    .find(existsSync);
  if (!python) throw new Error("Piper is not installed, see README.");

  const jobs = texts.map((text, index) => ({
    text,
    pace: VOICE_PACE,
    wav: path.join(folder, `${index}.wav`),
  }));
  execFileSync(python, ["scripts/lib/synthesize.py", voiceFile], {
    input: JSON.stringify(jobs),
    stdio: ["pipe", "inherit", "inherit"],
  });
  return jobs.map(({ wav }) => wav);
}
