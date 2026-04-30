import { prisma } from "@/lib/db";
import { progressBus, type ProgressEvent } from "@/lib/pipeline/progress";

export const runtime = "nodejs";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Params) {
  const { id } = await params;

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const enc = new TextEncoder();
      const send = (event: ProgressEvent) => {
        controller.enqueue(enc.encode(`data: ${JSON.stringify(event)}\n\n`));
      };

      // Replay current state from DB so late subscribers don't miss progress.
      const story = await prisma.story.findUnique({
        where: { id },
        include: { scenes: { orderBy: { index: "asc" } } },
      });

      if (!story) {
        controller.close();
        return;
      }

      const status = story.status as
        | "pending"
        | "generating"
        | "ready"
        | "failed";

      send({
        type: "status",
        status: status === "pending" ? "generating" : status,
        errorMsg: story.errorMsg ?? undefined,
      });

      if (story.title && story.scenes.length > 0) {
        send({
          type: "story_written",
          title: story.title,
          sceneCount: story.scenes.length,
        });
      }

      for (const scene of story.scenes) {
        if (scene.imageUrl) {
          send({
            type: "scene_image_ready",
            index: scene.index,
            imageUrl: scene.imageUrl,
          });
        }
      }

      if (status === "ready") {
        send({ type: "done" });
        controller.close();
        return;
      }

      if (status === "failed") {
        controller.close();
        return;
      }

      // Live updates.
      const listener = (event: ProgressEvent) => {
        send(event);
        if (event.type === "done") {
          progressBus.off(id, listener);
          controller.close();
        }
        if (event.type === "status" && event.status === "failed") {
          progressBus.off(id, listener);
          controller.close();
        }
      };
      progressBus.on(id, listener);

      // Heartbeat every 20s so proxies don't time the stream out.
      const heartbeat = setInterval(() => {
        try {
          controller.enqueue(enc.encode(`: heartbeat\n\n`));
        } catch {
          clearInterval(heartbeat);
        }
      }, 20000);

      // Clean up if the client closes the connection.
      const close = () => {
        progressBus.off(id, listener);
        clearInterval(heartbeat);
      };
      controller.error = ((orig) => (e: unknown) => {
        close();
        return orig(e);
      })(controller.error.bind(controller));
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
