import { prisma } from "@/lib/db";
import { getUserId } from "@/lib/userId";

export const runtime = "nodejs";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Params) {
  const { id } = await params;
  const ownerId = await getUserId();

  const story = await prisma.story.findUnique({
    where: { id },
    include: { scenes: { orderBy: { index: "asc" } } },
  });

  if (!story) return Response.json({ error: "Not found" }, { status: 404 });
  if (story.ownerId !== ownerId) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }

  return Response.json({ story });
}
