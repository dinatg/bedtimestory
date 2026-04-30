"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Pause, Play, Library } from "lucide-react";
import { BigButton } from "@/components/ui/BigButton";
import { PastelCard } from "@/components/ui/PastelCard";
import { SceneFrame } from "./SceneFrame";
import { BackgroundMusic } from "./BackgroundMusic";
import { speak, type SpeakHandle } from "@/lib/speech/speak";
import { onVoicesReady } from "@/lib/speech/voices";

type SceneData = {
  id: string;
  index: number;
  narration: string;
  imageUrl: string | null;
  status: string;
};

type StoryData = {
  id: string;
  title: string;
  status: string;
  errorMsg: string | null;
  musicTrack: string;
  scenes: SceneData[];
};

export function StoryPlayer({ initial }: { initial: StoryData }) {
  const [story, setStory] = useState<StoryData>(initial);
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [voicesReady, setVoicesReady] = useState(false);
  const speakRef = useRef<SpeakHandle | null>(null);

  const status = story.status as
    | "pending"
    | "generating"
    | "ready"
    | "failed";
  const ready = status === "ready";

  // Subscribe to SSE for progress until the story is fully ready.
  useEffect(() => {
    if (ready || status === "failed") return;

    const es = new EventSource(`/api/stories/${story.id}/status`);
    es.onmessage = (msg) => {
      try {
        const event = JSON.parse(msg.data);
        if (event.type === "status") {
          setStory((s) => ({
            ...s,
            status: event.status,
            errorMsg: event.errorMsg ?? s.errorMsg,
          }));
        } else if (event.type === "story_written") {
          setStory((s) => ({ ...s, title: event.title }));
        } else if (event.type === "scene_image_ready") {
          setStory((s) => {
            const scenes = [...s.scenes];
            const idx = event.index as number;
            scenes[idx] = {
              ...(scenes[idx] ?? {
                id: `tmp-${idx}`,
                index: idx,
                narration: "",
                imageUrl: null,
                status: "pending",
              }),
              imageUrl: event.imageUrl,
              status: "ready",
            };
            return { ...s, scenes };
          });
        } else if (event.type === "done") {
          es.close();
          // Refetch full story so we have narration + scene IDs from DB.
          void refetch();
        }
      } catch (e) {
        console.error("SSE parse error", e);
      }
    };
    es.onerror = () => {
      // EventSource auto-reconnects; stop only on explicit terminal events above.
    };
    return () => es.close();

    async function refetch() {
      try {
        const r = await fetch(`/api/stories/${story.id}`);
        if (!r.ok) return;
        const j = (await r.json()) as { story: StoryData };
        setStory(j.story);
      } catch {}
    }
  }, [story.id, ready, status]);

  // Wait for browser TTS voices to be loaded.
  useEffect(() => {
    onVoicesReady(() => setVoicesReady(true));
  }, []);

  const scenesReady = useMemo(
    () =>
      story.scenes.length > 0 &&
      story.scenes.every((s) => s.imageUrl) &&
      ready,
    [story.scenes, ready],
  );

  const stop = useCallback(() => {
    speakRef.current?.cancel();
    speakRef.current = null;
    setPlaying(false);
  }, []);

  const playFrom = useCallback(
    async (index: number) => {
      if (!scenesReady) return;
      setPlaying(true);
      let i = index;
      while (i < story.scenes.length) {
        const scene = story.scenes[i];
        setCurrent(i);
        const handle = speak(scene.narration);
        speakRef.current = handle;
        await handle.done;
        if (speakRef.current !== handle) return; // cancelled
        i += 1;
      }
      speakRef.current = null;
      setPlaying(false);
    },
    [scenesReady, story.scenes],
  );

  useEffect(
    () => () => {
      // Stop speech if the component unmounts
      if (typeof window !== "undefined") window.speechSynthesis?.cancel();
    },
    [],
  );

  const onPrev = () => {
    stop();
    setCurrent((c) => Math.max(0, c - 1));
  };
  const onNext = () => {
    stop();
    setCurrent((c) => Math.min(story.scenes.length - 1, c + 1));
  };

  if (status === "failed") {
    return (
      <PastelCard className="mx-auto w-full max-w-2xl text-center">
        <div className="space-y-4">
          <div className="text-5xl">😔</div>
          <h2 className="text-2xl font-semibold">
            Something went wrong while making your story.
          </h2>
          {story.errorMsg && (
            <p className="rounded-xl bg-peach/30 p-3 text-sm text-cocoa-soft">
              {story.errorMsg}
            </p>
          )}
          <div className="flex justify-center gap-3 pt-2">
            <Link href="/new">
              <BigButton variant="peach">Try again</BigButton>
            </Link>
            <Link href="/library">
              <BigButton variant="ghost">My library</BigButton>
            </Link>
          </div>
        </div>
      </PastelCard>
    );
  }

  const currentScene = story.scenes[current];

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="text-4xl font-bold">{story.title}</h1>
        {!ready && (
          <p className="mt-2 animate-pulse text-cocoa-soft">
            Spinning up your story…
          </p>
        )}
      </div>

      <SceneFrame
        index={current}
        imageUrl={currentScene?.imageUrl ?? null}
        narration={currentScene?.narration ?? null}
        total={Math.max(story.scenes.length, 5)}
      />

      <PastelCard className="mx-auto flex w-full max-w-3xl items-center justify-between gap-3">
        <BigButton
          variant="ghost"
          size="lg"
          onClick={onPrev}
          disabled={current === 0}
          aria-label="Previous scene"
        >
          <ChevronLeft className="h-6 w-6" />
        </BigButton>

        {playing ? (
          <BigButton
            variant="lavender"
            size="xl"
            onClick={stop}
            aria-label="Pause"
          >
            <span className="flex items-center gap-2">
              <Pause className="h-6 w-6" />
              Pause
            </span>
          </BigButton>
        ) : (
          <BigButton
            variant="mint"
            size="xl"
            onClick={() => playFrom(current)}
            disabled={!scenesReady || !voicesReady}
            aria-label="Play story"
          >
            <span className="flex items-center gap-2">
              <Play className="h-6 w-6" />
              {scenesReady ? "Play" : "Getting ready…"}
            </span>
          </BigButton>
        )}

        <BigButton
          variant="ghost"
          size="lg"
          onClick={onNext}
          disabled={current >= story.scenes.length - 1}
          aria-label="Next scene"
        >
          <ChevronRight className="h-6 w-6" />
        </BigButton>
      </PastelCard>

      <div className="flex justify-center">
        <Link href="/library">
          <BigButton variant="ghost">
            <span className="flex items-center gap-2">
              <Library className="h-5 w-5" />
              My library
            </span>
          </BigButton>
        </Link>
      </div>

      <BackgroundMusic track={story.musicTrack} playing={playing} />
    </div>
  );
}
