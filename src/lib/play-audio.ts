import { publicUrl } from "@/config/site";
import type { Recording } from "./assets";
import { readLearner } from "./learner";

let playing: HTMLAudioElement | undefined;

export function stopAudio() {
  playing?.pause();
}

/** Plays a recording and stops the previous one. */
export function playAudio(recording: Recording | string) {
  stopAudio();
  const url =
    typeof recording === "string"
      ? recording
      : (recording[readLearner().voice] ?? Object.values(recording)[0]);
  playing = new Audio(publicUrl(url));
  // Rejects when another recording interrupts this one, which is fine.
  playing.play().catch(() => {});
}
