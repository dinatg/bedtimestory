import { notFound, forbidden } from "next/navigation";
import { prisma } from "@/lib/db";
import { getOrCreateUserId } from "@/lib/userId";
import { StoryPlayer } from "@/components/player/StoryPlayer";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };

export default async function StoryPage({ params }: Params) {
  const { id } = await params;
  const ownerId = await getOrCreateUserId();

  const story = await prisma.story.findUnique({
    where: { id },
    include: { scenes: { orderBy: { index: "asc" } } },
  });

  if (!story) notFound();
  if (story.ownerId !== ownerId) {
    if (typeof forbidden === "function") forbidden();
    notFound();
  }

  return (
    <main className="flex flex-1 flex-col px-4 py-8">
      <StoryPlayer
        initial={{
          id: story.id,
          title: story.title,
          status: story.status,
          errorMsg: story.errorMsg,
          musicTrack: story.musicTrack,
          scenes: story.scenes.map((s) => ({
            id: s.id,
            index: s.index,
            narration: s.narration,
            imageUrl: s.imageUrl,
            status: s.status,
          })),
        }}
      />
    </main>
  );
}
