"use client";

import { useEffect, useRef } from "react";

export function BackgroundMusic({
  track,
  playing,
}: {
  track: string;
  playing: boolean;
}) {
  const ref = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const a = ref.current;
    if (!a) return;
    a.volume = 0.15;
    if (playing) {
      a.play().catch(() => {
        // Autoplay can fail without a gesture; the parent ensures one happened.
      });
    } else {
      a.pause();
    }
  }, [playing]);

  return (
    <audio
      ref={ref}
      src={`/music/${track}`}
      loop
      preload="auto"
      aria-hidden
    />
  );
}
