export const voiceIds = ["female", "male"] as const;
export type VoiceId = (typeof voiceIds)[number];

export const geminiModel = "gemini-3.8-flash-lite-tts";

/** Languages read by Gemini voices. The others have one Piper voice. */
export const geminiVoices: Record<string, Partial<Record<VoiceId, string>> | undefined> =
  {
    // Next: add male: "Achird" and run "npm run data:audio -- hr".
    // With two voices the choice shows up on /settings (not on the map).
    hr: { female: "Sulafat" },
  };

/** The voices a learner of this language can choose from. */
export const voicesOf = (language: string) =>
  voiceIds.filter((voice) => geminiVoices[language]?.[voice]);
