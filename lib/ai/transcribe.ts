import { openrouter } from "./openrouter";
import { env } from "@/lib/env";
import type { ChatCompletion } from "openai/resources/chat/completions";

export async function transcribeAudio(args: {
  base64: string;
  format: "webm" | "mp3" | "wav" | "ogg" | "m4a";
}): Promise<string> {
  const completion = (await openrouter.chat.completions.create({
    model: env.MODEL_TRANSCRIBE,
    messages: [
      {
        role: "user",
        content: [
          {
            type: "text",
            text: "Transcribe the speech in this audio clip verbatim. Return only the transcript text — no preamble, no quotes, no commentary. If the audio is silent or unintelligible, return an empty string.",
          },
          // OpenRouter accepts input_audio content parts on multimodal models.
          {
            type: "input_audio",
            input_audio: { data: args.base64, format: args.format },
          },
        ] as unknown as Parameters<
          typeof openrouter.chat.completions.create
        >[0]["messages"][number]["content"],
      },
    ],
    temperature: 0,
  } as Parameters<typeof openrouter.chat.completions.create>[0])) as ChatCompletion;

  const text = completion.choices[0]?.message?.content;
  if (typeof text !== "string") {
    throw new Error("Transcription model did not return text content.");
  }
  return text.trim();
}
