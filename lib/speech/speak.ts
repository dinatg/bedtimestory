"use client";

import { pickKidVoice } from "./voices";

export type SpeakHandle = {
  cancel: () => void;
  done: Promise<void>;
};

export function speak(text: string): SpeakHandle {
  if (typeof window === "undefined" || !window.speechSynthesis) {
    return { cancel: () => {}, done: Promise.resolve() };
  }

  // Cancel any in-flight utterance first; speechSynthesis is a global queue.
  window.speechSynthesis.cancel();

  const utter = new SpeechSynthesisUtterance(text);
  const voice = pickKidVoice();
  if (voice) {
    utter.voice = voice;
    utter.lang = voice.lang;
  }
  utter.rate = 0.95;
  utter.pitch = 1.1;
  utter.volume = 1;

  let resolveDone!: () => void;
  const done = new Promise<void>((resolve) => {
    resolveDone = resolve;
  });

  utter.onend = () => resolveDone();
  utter.onerror = () => resolveDone();

  window.speechSynthesis.speak(utter);

  return {
    cancel: () => {
      window.speechSynthesis.cancel();
      resolveDone();
    },
    done,
  };
}
