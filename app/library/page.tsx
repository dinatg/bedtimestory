import Link from "next/link";
import { ArrowLeft, Sparkles } from "lucide-react";
import { prisma } from "@/lib/db";
import { getOrCreateUserId } from "@/lib/userId";
import { StoryCard } from "@/components/library/StoryCard";
import { BigButton } from "@/components/ui/BigButton";

export const dynamic = "force-dynamic";

export default async function LibraryPage() {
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

  return (
    <main className="flex flex-1 flex-col px-4 py-8">
      <div className="mx-auto w-full max-w-5xl space-y-8">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1 rounded-full px-3 py-2 text-cocoa-soft hover:bg-white/60"
          >
            <ArrowLeft className="h-5 w-5" />
            <span>Home</span>
          </Link>
          <h1 className="text-3xl font-bold sm:text-4xl">My Stories</h1>
          <span className="w-16" />
        </div>

        {stories.length === 0 ? (
          <div className="mx-auto max-w-md space-y-6 pt-12 text-center">
            <div className="text-6xl">📚</div>
            <p className="text-xl text-cocoa-soft">
              No stories yet. Let&apos;s make your first one!
            </p>
            <Link href="/new">
              <BigButton variant="peach" size="xl">
                <span className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5" />
                  Start a new story
                </span>
              </BigButton>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {stories.map((s) => (
              <StoryCard
                key={s.id}
                story={{
                  ...s,
                  createdAt: s.createdAt.toISOString(),
                }}
              />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
