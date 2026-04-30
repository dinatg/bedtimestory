"use client";

import { AnimatePresence, motion } from "framer-motion";
import { PastelCard } from "@/components/ui/PastelCard";

export function SceneFrame({
  index,
  imageUrl,
  narration,
  total,
}: {
  index: number;
  imageUrl: string | null;
  narration: string | null;
  total: number;
}) {
  return (
    <PastelCard className="mx-auto w-full max-w-3xl overflow-hidden p-0">
      <div className="relative aspect-square w-full bg-gradient-to-br from-sky/30 to-lavender/30">
        <AnimatePresence mode="wait">
          {imageUrl ? (
            <motion.img
              key={imageUrl}
              src={imageUrl}
              alt={`Scene ${index + 1}`}
              initial={{ opacity: 0, scale: 1.02 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.6 }}
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex h-full w-full items-center justify-center"
            >
              <div className="space-y-2 text-center">
                <div className="text-5xl">🎨</div>
                <p className="animate-pulse text-cocoa-soft">
                  Painting this scene…
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <div className="space-y-2 p-6">
        <p className="text-sm font-medium text-cocoa-soft">
          Scene {index + 1} of {total}
        </p>
        <p className="text-xl leading-relaxed">
          {narration ?? "…"}
        </p>
      </div>
    </PastelCard>
  );
}
