"use client";

import { motion } from "framer-motion";
import { Star } from "lucide-react";
import clsx from "clsx";

export function ProgressStars({
  total,
  current,
}: {
  total: number;
  current: number;
}) {
  return (
    <div className="flex items-center justify-center gap-3">
      {Array.from({ length: total }).map((_, i) => {
        const filled = i < current;
        const active = i === current;
        return (
          <motion.div
            key={i}
            animate={{ scale: active ? 1.2 : 1 }}
            transition={{ type: "spring", stiffness: 280, damping: 14 }}
            className={clsx(
              "rounded-full p-1",
              active && "bg-white/60 shadow-soft",
            )}
          >
            <Star
              className={clsx(
                "h-7 w-7 transition-colors",
                filled || active
                  ? "fill-peach-deep stroke-peach-deep"
                  : "fill-transparent stroke-cocoa/30",
              )}
              strokeWidth={2}
            />
          </motion.div>
        );
      })}
    </div>
  );
}
