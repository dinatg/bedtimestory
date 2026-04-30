import { openrouter } from "./openrouter";
import { env } from "@/lib/env";
import type {
  ChatCompletion,
  ChatCompletionContentPart,
} from "openai/resources/chat/completions";

const STYLE_GUIDE =
  "Storybook illustration for young children. Soft pastel palette (cream, peach, sky blue, mint, lavender). Round friendly shapes, gentle warm lighting, painterly digital art, no text, no scary or dark elements.";

const CHARACTER_CONSISTENCY =
  "Match the main character's appearance EXACTLY to the reference image — same species, body shape, colors, clothing, and accessories.";

export async function generateSceneImage(args: {
  prompt: string;
  previousImageBase64?: string;
}): Promise<Buffer> {
  const userParts: ChatCompletionContentPart[] = [];

  if (args.previousImageBase64) {
    userParts.push({
      type: "image_url",
      image_url: {
        url: `data:image/png;base64,${args.previousImageBase64}`,
      },
    });
    userParts.push({
      type: "text",
      text: `${CHARACTER_CONSISTENCY}\n\n${STYLE_GUIDE}\n\nNew scene: ${args.prompt}`,
    });
  } else {
    userParts.push({
      type: "text",
      text: `${STYLE_GUIDE}\n\nScene: ${args.prompt}`,
    });
  }

  const completion = (await openrouter.chat.completions.create({
    model: env.MODEL_IMAGE,
    messages: [{ role: "user", content: userParts }],
    // OpenRouter accepts `modalities` to request image output from image-gen models.
    ...({ modalities: ["image", "text"] } as object),
  } as Parameters<typeof openrouter.chat.completions.create>[0])) as ChatCompletion;

  // OpenRouter returns image content in `message.images[0].image_url.url`
  // (data URL) for image-generation models.
  const message = completion.choices[0]?.message as unknown as {
    images?: { image_url?: { url?: string } }[];
    content?: unknown;
  };

  const dataUrl =
    message?.images?.[0]?.image_url?.url ?? extractInlineImage(message?.content);

  if (!dataUrl) {
    throw new Error("Image model did not return an image.");
  }

  const base64 = dataUrl.replace(/^data:image\/\w+;base64,/, "");
  return Buffer.from(base64, "base64");
}

function extractInlineImage(content: unknown): string | undefined {
  if (!Array.isArray(content)) return undefined;
  for (const part of content) {
    if (
      part &&
      typeof part === "object" &&
      "type" in part &&
      (part as { type: string }).type === "image_url"
    ) {
      const url = (part as { image_url?: { url?: string } }).image_url?.url;
      if (url) return url;
    }
  }
  return undefined;
}
