import { EventEmitter } from "events";

export type ProgressEvent =
  | { type: "status"; status: "generating" | "ready" | "failed"; errorMsg?: string }
  | { type: "story_written"; title: string; sceneCount: number }
  | { type: "scene_image_ready"; index: number; imageUrl: string }
  | { type: "done" };

type Bus = EventEmitter & {
  emitFor(storyId: string, event: ProgressEvent): void;
  on(storyId: string, listener: (e: ProgressEvent) => void): Bus;
  off(storyId: string, listener: (e: ProgressEvent) => void): Bus;
};

const g = globalThis as unknown as { __btsBus?: Bus };

function makeBus(): Bus {
  const bus = new EventEmitter() as Bus;
  bus.setMaxListeners(0);
  bus.emitFor = (storyId, event) => {
    bus.emit(storyId, event);
  };
  return bus;
}

export const progressBus: Bus = g.__btsBus ?? (g.__btsBus = makeBus());
