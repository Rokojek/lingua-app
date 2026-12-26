export const voiceIds = ["female", "male"] as const;
export type VoiceId = (typeof voiceIds)[number];

/**
 * Recorded first, for every text. The other voices may still be missing in new units:
 * the app then plays this one.
 */
export const mainVoice: VoiceId = "female";

export const geminiModel = "gemini-3.8-flash-lite-tts";

/** Languages read by Gemini voices. The others have one Piper voice. */
export const geminiVoices: Record<string, Partial<Record<VoiceId, string>> | undefined> =
  {
    hr: { female: "Sulafat", male: "Achird" },
    es: { female: "Sulafat" },
  };

/** The voices a learner of this language can choose from. */
export const voicesOf = (language: string) =>
  voiceIds.filter((voice) => geminiVoices[language]?.[voice]);
