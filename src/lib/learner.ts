"use client";

import { useSyncExternalStore } from "react";
import { z } from "zod";
import { voiceIds } from "@/config/voices";

/** Everything the app remembers. It stays on the learner's phone, there is no account. */
const learnerSchema = z.object({
  /** Slug of the last used course. */
  course: z.string().optional(),
  voice: z.enum(voiceIds).default("female"),
  /** Finished lessons, see lesson-key.ts. */
  completed: z.array(z.string()).default([]),
  /** The last unit known before starting, for each course. Null means from zero. */
  known: z.record(z.string(), z.string().nullable()).default({}),
  /** Sentences said well, see spokenKey. */
  spoken: z.array(z.string()).default([]),
  /** Answers the learner thinks are right too. */
  reports: z
    .array(z.object({ prompt: z.string(), expected: z.string(), answer: z.string() }))
    .default([]),
});

export type Learner = z.infer<typeof learnerSchema>;

const STORAGE_KEY = "lingua-app";
const nobody = learnerSchema.parse({});
const listeners = new Set<() => void>();
let cached: { text: string | null; learner: Learner } = { text: null, learner: nobody };

/** The text, because ids change whenever the content is rebuilt. */
export const spokenKey = (language: string, sentence: string) =>
  `${language}: ${sentence}`;

export function readLearner(): Learner {
  let text: string | null = null;
  try {
    text = localStorage.getItem(STORAGE_KEY);
  } catch {
    return cached.learner; // storage is blocked, so it lasts until the page is closed
  }
  if (text !== cached.text) cached = { text, learner: parse(text) };
  return cached.learner;
}

function parse(text: string | null) {
  try {
    return learnerSchema.parse(JSON.parse(text ?? "{}"));
  } catch {
    return nobody;
  }
}

export function updateLearner(change: Partial<Learner>) {
  const learner = { ...readLearner(), ...change };
  const text = JSON.stringify(learner);
  try {
    localStorage.setItem(STORAGE_KEY, text);
    cached = { text, learner };
  } catch {
    cached = { ...cached, learner };
  }
  listeners.forEach((listener) => listener());
}

function addTo(list: "completed" | "spoken", key: string) {
  const learner = readLearner();
  if (learner[list].includes(key)) return;
  updateLearner({ [list]: [...learner[list], key] });
  // Asks the browser not to delete the progress when the phone runs out of space.
  void navigator.storage?.persist?.().catch(() => {});
}

export const saveCompleted = (key: string) => addTo("completed", key);
export const saveSpoken = (key: string) => addTo("spoken", key);

export const saveKnownUnit = (course: string, unit: string | null) =>
  updateLearner({ known: { ...readLearner().known, [course]: unit } });

export const saveReport = (report: Learner["reports"][number]) =>
  updateLearner({ reports: [...readLearner().reports, report] });

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener); // another tab
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

/** The saved progress. Empty in the prepared html, filled in right after loading. */
export const useLearner = () =>
  useSyncExternalStore(subscribe, readLearner, () => nobody);
