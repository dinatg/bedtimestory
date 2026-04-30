import { prisma } from "@/lib/db";
import { generateStoryline } from "@/lib/ai/story";
import { generateSceneImage } from "@/lib/ai/image";
import { storage } from "@/lib/storage";
import { progressBus } from "./progress";

export async function runGeneration(storyId: string) {
  try {
    const story = await prisma.story.findUnique({ where: { id: storyId } });
    if (!story) throw new Error(`Story ${storyId} not found`);

    await prisma.story.update({
      where: { id: storyId },
      data: { status: "generating" },
    });
    progressBus.emitFor(storyId, { type: "status", status: "generating" });

    // 1. Story text
    const storyline = await generateStoryline({
      funny: story.funnyAnswer,
      nice: story.niceAnswer,
      bad: story.badAnswer,
    });

    await prisma.$transaction([
      prisma.story.update({
        where: { id: storyId },
        data: { title: storyline.title },
      }),
      ...storyline.scenes.map((scene, index) =>
        prisma.scene.create({
          data: {
            storyId,
            index,
            narration: scene.narration,
            imagePrompt: scene.imagePrompt,
          },
        }),
      ),
    ]);

    progressBus.emitFor(storyId, {
      type: "story_written",
      title: storyline.title,
      sceneCount: storyline.scenes.length,
    });

    // 2. Sequential image gen. Character consistency via previous-image carry-over is
    // disabled here because passing the prior PNG inflates input tokens past the free-tier
    // budget on later scenes. Re-enable by setting IMAGE_CARRY_PREV=1 once credits are added.
    const carryPrev = process.env.IMAGE_CARRY_PREV === "1";
    let prevBase64: string | undefined;
    for (let i = 0; i < storyline.scenes.length; i++) {
      const scene = storyline.scenes[i];
      const png = await generateSceneImage({
        prompt: scene.imagePrompt,
        previousImageBase64: carryPrev ? prevBase64 : undefined,
      });
      const url = await storage.saveImage(storyId, i, png);
      if (carryPrev) prevBase64 = png.toString("base64");

      await prisma.scene.update({
        where: { storyId_index: { storyId, index: i } },
        data: { imageUrl: url, status: "ready" },
      });

      // Set the cover from the first scene as soon as it's ready.
      if (i === 0) {
        await prisma.story.update({
          where: { id: storyId },
          data: { coverUrl: url },
        });
      }

      progressBus.emitFor(storyId, {
        type: "scene_image_ready",
        index: i,
        imageUrl: url,
      });
    }

    await prisma.story.update({
      where: { id: storyId },
      data: { status: "ready" },
    });
    progressBus.emitFor(storyId, { type: "status", status: "ready" });
    progressBus.emitFor(storyId, { type: "done" });
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    console.error(`[orchestrator] Story ${storyId} failed:`, err);
    await prisma.story
      .update({
        where: { id: storyId },
        data: { status: "failed", errorMsg },
      })
      .catch(() => {});
    progressBus.emitFor(storyId, { type: "status", status: "failed", errorMsg });
  }
}
