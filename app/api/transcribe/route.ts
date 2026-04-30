import { NextRequest } from "next/server";
import { transcribeAudio } from "@/lib/ai/transcribe";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const form = await req.formData();
    const file = form.get("audio");
    if (!(file instanceof Blob)) {
      return Response.json({ error: "Missing audio blob" }, { status: 400 });
    }

    const buf = Buffer.from(await file.arrayBuffer());
    const base64 = buf.toString("base64");
    const mime = file.type || "audio/webm";
    const format = mimeToFormat(mime);

    const text = await transcribeAudio({ base64, format });
    return Response.json({ text });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Transcription failed";
    console.error("[/api/transcribe]", err);
    return Response.json({ error: msg }, { status: 500 });
  }
}

function mimeToFormat(
  mime: string,
): "webm" | "mp3" | "wav" | "ogg" | "m4a" {
  if (mime.includes("webm")) return "webm";
  if (mime.includes("mpeg") || mime.includes("mp3")) return "mp3";
  if (mime.includes("wav")) return "wav";
  if (mime.includes("ogg")) return "ogg";
  if (mime.includes("mp4") || mime.includes("m4a")) return "m4a";
  return "webm";
}
