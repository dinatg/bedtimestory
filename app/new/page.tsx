"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PromptStep } from "@/components/flow/PromptStep";
import { ProgressStars } from "@/components/flow/ProgressStars";
import { PastelCard } from "@/components/ui/PastelCard";

const STEPS = [
  {
    key: "funny",
    emoji: "😂",
    question: "What was a funny thing you saw today?",
    helper: "It can be anything that made you giggle.",
  },
  {
    key: "nice",
    emoji: "💖",
    question: "What was a nice thing you saw today?",
    helper: "Something kind, beautiful, or warm.",
  },
  {
    key: "bad",
    emoji: "🌧️",
    question: "Was anything tricky or not-so-fun?",
    helper: "Don't worry — we'll turn it into a friendly little adventure.",
  },
] as const;

type Answers = Record<(typeof STEPS)[number]["key"], string>;

export default function NewStoryPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({
    funny: "",
    nice: "",
    bad: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const isLast = step === STEPS.length - 1;

  async function handleNext() {
    if (!isLast) {
      setStep((s) => s + 1);
      return;
    }

    setSubmitting(true);
    setSubmitError(null);
    try {
      const res = await fetch("/api/stories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(answers),
      });
      if (!res.ok) {
        const j = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(j.error ?? `Failed (${res.status})`);
      }
      const j = (await res.json()) as { id: string };
      router.push(`/story/${j.id}`);
    } catch (e) {
      setSubmitError(e instanceof Error ? e.message : "Could not start story");
      setSubmitting(false);
    }
  }

  const current = STEPS[step];

  return (
    <main className="flex flex-1 flex-col px-4 py-8">
      <div className="mx-auto w-full max-w-2xl space-y-6">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1 rounded-full px-3 py-2 text-cocoa-soft hover:bg-white/60"
          >
            <ArrowLeft className="h-5 w-5" />
            <span>Home</span>
          </Link>
          <ProgressStars total={STEPS.length} current={step} />
          <span className="w-16" />
        </div>

        {submitting ? (
          <PastelCard className="text-center">
            <div className="space-y-3 py-6">
              <div className="text-5xl">✨</div>
              <p className="text-xl">Sprinkling story dust…</p>
              <p className="text-cocoa-soft">This takes a few seconds.</p>
            </div>
          </PastelCard>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={current.key}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.25 }}
            >
              <PromptStep
                question={current.question}
                emoji={current.emoji}
                helper={current.helper}
                value={answers[current.key]}
                onChange={(v) =>
                  setAnswers((a) => ({ ...a, [current.key]: v }))
                }
                onNext={handleNext}
                isLast={isLast}
              />
            </motion.div>
          </AnimatePresence>
        )}

        {submitError && (
          <PastelCard className="bg-peach/30 text-center text-cocoa">
            {submitError}
          </PastelCard>
        )}
      </div>
    </main>
  );
}
