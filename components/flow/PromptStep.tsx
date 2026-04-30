"use client";

import { useEffect, useRef, useState } from "react";
import { MicButton } from "@/components/ui/MicButton";
import { BigButton } from "@/components/ui/BigButton";
import { PastelCard } from "@/components/ui/PastelCard";

type Props = {
  question: string;
  emoji: string;
  helper: string;
  value: string;
  onChange: (v: string) => void;
  onNext: () => void;
  isLast?: boolean;
  nextLabel?: string;
};

export function PromptStep({
  question,
  emoji,
  helper,
  value,
  onChange,
  onNext,
  isLast,
  nextLabel,
}: Props) {
  const [recording, setRecording] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const recRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);

  useEffect(
    () => () => {
      recRef.current?.stream.getTracks().forEach((t) => t.stop());
    },
    [],
  );

  async function startRecording() {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream, { mimeType: pickMimeType() });
      chunksRef.current = [];
      mr.ondataavailable = (e) => {
        if (e.data.size) chunksRef.current.push(e.data);
      };
      mr.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: mr.mimeType });
        chunksRef.current = [];
        await uploadAndTranscribe(blob);
      };
      mr.start();
      recRef.current = mr;
      setRecording(true);
    } catch (e) {
      setError(
        e instanceof Error
          ? `Mic access failed: ${e.message}. You can type your answer instead.`
          : "Mic access failed.",
      );
      setRecording(false);
    }
  }

  function stopRecording() {
    setRecording(false);
    recRef.current?.stop();
  }

  async function uploadAndTranscribe(blob: Blob) {
    setTranscribing(true);
    try {
      const fd = new FormData();
      fd.append("audio", blob, `recording.${blobExt(blob)}`);
      const res = await fetch("/api/transcribe", { method: "POST", body: fd });
      if (!res.ok) {
        const j = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(j.error ?? `Transcription failed (${res.status})`);
      }
      const j = (await res.json()) as { text: string };
      onChange(j.text);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Transcription failed");
    } finally {
      setTranscribing(false);
    }
  }

  return (
    <PastelCard className="mx-auto w-full max-w-2xl">
      <div className="space-y-6 text-center">
        <div className="text-6xl">{emoji}</div>
        <h2 className="text-3xl font-semibold leading-snug">{question}</h2>
        <p className="text-cocoa-soft">{helper}</p>

        <div className="flex justify-center pt-2">
          <MicButton
            recording={recording}
            onClick={recording ? stopRecording : startRecording}
            disabled={transcribing}
          />
        </div>

        {transcribing && (
          <p className="animate-pulse text-cocoa-soft">Listening carefully…</p>
        )}

        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="…or type the answer here"
          rows={3}
          className="w-full resize-none rounded-2xl border border-cocoa/15 bg-white p-4 text-lg leading-relaxed text-cocoa placeholder:text-cocoa/40 focus:border-peach-deep focus:outline-none"
        />

        {error && (
          <p className="rounded-xl bg-peach/40 p-3 text-sm text-cocoa">
            {error}
          </p>
        )}

        <div className="pt-2">
          <BigButton
            variant={isLast ? "mint" : "peach"}
            size="xl"
            onClick={onNext}
            disabled={recording || transcribing}
          >
            {nextLabel ?? (isLast ? "Make my story ✨" : "Next →")}
          </BigButton>
        </div>
      </div>
    </PastelCard>
  );
}

function pickMimeType(): string {
  if (typeof MediaRecorder === "undefined") return "audio/webm";
  const candidates = [
    "audio/webm;codecs=opus",
    "audio/webm",
    "audio/mp4",
    "audio/ogg;codecs=opus",
  ];
  for (const c of candidates) {
    if (MediaRecorder.isTypeSupported(c)) return c;
  }
  return "audio/webm";
}

function blobExt(blob: Blob) {
  if (blob.type.includes("webm")) return "webm";
  if (blob.type.includes("mp4")) return "m4a";
  if (blob.type.includes("ogg")) return "ogg";
  return "webm";
}
