/** The parts of the browser's speech recognition that we use. Chrome has it. */
type Recognition = {
  lang: string;
  maxAlternatives: number;
  onresult:
    ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
};

type SpeechWindow = {
  SpeechRecognition?: new () => Recognition;
  webkitSpeechRecognition?: new () => Recognition;
};

const findRecognition = () => {
  const { SpeechRecognition, webkitSpeechRecognition } = window as SpeechWindow;
  return SpeechRecognition ?? webkitSpeechRecognition;
};

export const canRecognize = () => findRecognition() !== undefined;

export type ListenResult =
  | { type: "heard"; guesses: string[] }
  | { type: "silence" }
  | { type: "blocked" } // no permission or no microphone
  | { type: "unavailable" }; // no internet, or the browser does not know the language

/** Listens to one sentence. The only file to change for another recognition service. */
export function listen(locale: string) {
  const Recognition = findRecognition();
  if (!Recognition) {
    return {
      result: Promise.resolve<ListenResult>({ type: "unavailable" }),
      stop() {},
      cancel() {},
    };
  }
  const recognition = new Recognition();
  recognition.lang = locale;
  recognition.maxAlternatives = 5;

  const result = new Promise<ListenResult>((resolve) => {
    recognition.onresult = ({ results }) => {
      const guesses = Array.from(results[0], ({ transcript }) => transcript);
      resolve({ type: "heard", guesses });
    };
    recognition.onerror = ({ error }) => {
      if (error === "not-allowed" || error === "audio-capture")
        resolve({ type: "blocked" });
      else if (error === "no-speech" || error === "aborted") resolve({ type: "silence" });
      else resolve({ type: "unavailable" });
    };
    recognition.onend = () => resolve({ type: "silence" }); // ignored after a result
  });
  recognition.start();
  return {
    result,
    stop: () => recognition.stop(),
    cancel: () => recognition.abort(),
  };
}
