"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import clsx from "clsx";

type Story = {
  id: string;
  title: string;
  status: string;
  coverUrl: string | null;
  createdAt: string;
};

export function StoryCard({ story }: { story: Story }) {
  const ready = story.status === "ready";
  const generating =
    story.status === "generating" || story.status === "pending";
  const failed = story.status === "failed";

  const inner = (
    <motion.div
      whileHover={{ y: -4, scale: 1.02 }}
      transition={{ type: "spring", stiffness: 280, damping: 18 }}
      className="overflow-hidden rounded-3xl bg-white/85 shadow-soft"
    >
      <div className="relative aspect-square w-full bg-gradient-to-br from-sky/30 to-lavender/30">
        {story.coverUrl ? (
          <img
            src={story.coverUrl}
            alt={story.title}
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <div className="text-5xl">{generating ? "🎨" : failed ? "😔" : "📖"}</div>
          </div>
        )}
      </div>
      <div className="space-y-1 p-4">
        <p className="line-clamp-2 text-lg font-semibold leading-snug">
          {story.title || "Untitled story"}
        </p>
        <p
          className={clsx(
            "text-xs",
            ready
              ? "text-cocoa-soft"
              : failed
                ? "text-rose-700"
                : "animate-pulse text-cocoa-soft",
          )}
        >
          {ready
            ? new Date(story.createdAt).toLocaleDateString(undefined, {
                month: "short",
                day: "numeric",
              })
            : failed
              ? "Didn't finish"
              : "Still being painted…"}
        </p>
      </div>
    </motion.div>
  );

  return (
    <Link href={`/story/${story.id}`} aria-label={story.title}>
      {inner}
    </Link>
  );
}
