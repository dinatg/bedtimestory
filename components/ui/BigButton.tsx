"use client";

import { motion, type HTMLMotionProps } from "framer-motion";
import clsx from "clsx";
import { forwardRef } from "react";

type Variant = "peach" | "sky" | "mint" | "lavender" | "ghost";

const VARIANT_CLASS: Record<Variant, string> = {
  peach: "bg-peach-deep text-cocoa hover:bg-peach",
  sky: "bg-sky-deep text-cocoa hover:bg-sky",
  mint: "bg-mint text-cocoa hover:brightness-105",
  lavender: "bg-lavender text-cocoa hover:brightness-105",
  ghost:
    "bg-white/70 text-cocoa border border-cocoa/15 hover:bg-white",
};

type Props = HTMLMotionProps<"button"> & {
  variant?: Variant;
  size?: "lg" | "xl";
};

export const BigButton = forwardRef<HTMLButtonElement, Props>(function BigButton(
  { variant = "peach", size = "lg", className, children, ...rest },
  ref,
) {
  const sizeCls =
    size === "xl"
      ? "px-10 py-6 text-2xl rounded-3xl min-h-[80px]"
      : "px-7 py-4 text-lg rounded-2xl min-h-[64px]";

  return (
    <motion.button
      ref={ref}
      whileHover={{ scale: 1.04 }}
      whileTap={{ scale: 0.92 }}
      transition={{ type: "spring", stiffness: 300, damping: 14 }}
      className={clsx(
        "font-semibold shadow-soft transition-colors disabled:opacity-50 disabled:cursor-not-allowed",
        sizeCls,
        VARIANT_CLASS[variant],
        className,
      )}
      {...rest}
    >
      {children}
    </motion.button>
  );
});
