"use client";

const PREFERRED = [
  "Samantha",
  "Karen",
  "Tessa",
  "Allison",
  "Ava",
  "Susan",
  "Google US English",
  "Google UK English Female",
  "Microsoft Aria Online (Natural)",
  "Microsoft Jenny Online (Natural)",
];

let cached: SpeechSynthesisVoice | null = null;

export function pickKidVoice(): SpeechSynthesisVoice | null {
  if (typeof window === "undefined" || !window.speechSynthesis) return null;
  if (cached) return cached;

  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  for (const name of PREFERRED) {
    const match = voices.find((v) => v.name.includes(name));
    if (match) {
      cached = match;
      return match;
    }
  }

  // Prefer English female-sounding voices.
  const enFemale = voices.find(
    (v) => /en[-_]/.test(v.lang) && /female|woman/i.test(v.name),
  );
  if (enFemale) {
    cached = enFemale;
    return enFemale;
  }

  const en = voices.find((v) => /en[-_]/.test(v.lang));
  if (en) {
    cached = en;
    return en;
  }

  cached = voices[0];
  return cached;
}

export function onVoicesReady(cb: () => void) {
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  if (window.speechSynthesis.getVoices().length) {
    cb();
    return;
  }
  window.speechSynthesis.addEventListener("voiceschanged", cb, { once: true });
}
