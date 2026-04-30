"use client";

import { motion } from "framer-motion";
import { Mic, Square } from "lucide-react";
import clsx from "clsx";

export function MicButton({
  recording,
  onClick,
  disabled,
}: {
  recording: boolean;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={recording}
      aria-label={recording ? "Stop recording" : "Start recording"}
      whileTap={{ scale: 0.92 }}
      animate={
        recording
          ? { scale: [1, 1.06, 1], boxShadow: "0 0 0 12px rgba(255,180,122,0.25)" }
          : { scale: 1, boxShadow: "0 8px 28px -10px rgba(90,70,52,0.25)" }
      }
      transition={
        recording
          ? { duration: 1.2, repeat: Infinity, ease: "easeInOut" }
          : { type: "spring", stiffness: 300, damping: 14 }
      }
      className={clsx(
        "flex h-40 w-40 items-center justify-center rounded-full text-cocoa transition-colors disabled:opacity-50",
        recording ? "bg-peach-deep" : "bg-white",
      )}
    >
      {recording ? (
        <Square className="h-16 w-16" strokeWidth={2.4} />
      ) : (
        <Mic className="h-16 w-16" strokeWidth={2.4} />
      )}
    </motion.button>
  );
}
