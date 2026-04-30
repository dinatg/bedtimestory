import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { getOrCreateUserId } from "@/lib/userId";
import { runGeneration } from "@/lib/pipeline/orchestrator";

export const runtime = "nodejs";

const MUSIC_TRACKS = ["lullaby-1.mp3", "lullaby-2.mp3", "lullaby-3.mp3"];

export async function GET() {
  const ownerId = await getOrCreateUserId();
  const stories = await prisma.story.findMany({
    where: { ownerId },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      title: true,
      status: true,
      coverUrl: true,
      createdAt: true,
    },
  });
  return Response.json({ stories });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      funny?: string;
      nice?: string;
      bad?: string;
      musicTrack?: string;
    };

    const funny = (body.funny ?? "").toString().trim();
    const nice = (body.nice ?? "").toString().trim();
    const bad = (body.bad ?? "").toString().trim();

    if (!funny && !nice && !bad) {
      return Response.json(
        { error: "At least one answer is required" },
        { status: 400 },
      );
    }

    const ownerId = await getOrCreateUserId();
    const musicTrack = MUSIC_TRACKS.includes(body.musicTrack ?? "")
      ? body.musicTrack!
      : MUSIC_TRACKS[Math.floor(Math.random() * MUSIC_TRACKS.length)];

    const story = await prisma.story.create({
      data: {
        ownerId,
        title: "A new bedtime story",
        funnyAnswer: funny,
        niceAnswer: nice,
        badAnswer: bad,
        musicTrack,
      },
      select: { id: true },
    });

    void runGeneration(story.id);

    return Response.json({ id: story.id });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to create story";
    console.error("[/api/stories POST]", err);
    return Response.json({ error: msg }, { status: 500 });
  }
}
