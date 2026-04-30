import { openrouter } from "./openrouter";
import { env } from "@/lib/env";
import {
  STORY_SYSTEM_PROMPT,
  EMIT_STORY_TOOL,
  buildUserPrompt,
} from "@/lib/prompts/story";

export type Storyline = {
  title: string;
  scenes: { narration: string; imagePrompt: string }[];
};

type Inputs = { funny: string; nice: string; bad: string };

export async function generateStoryline(inputs: Inputs): Promise<Storyline> {
  const completion = await openrouter.chat.completions.create({
    model: env.MODEL_STORY,
    messages: [
      {
        role: "system",
        content: STORY_SYSTEM_PROMPT,
        // OpenRouter forwards Anthropic prompt-caching when routing to Claude.
        // Older OpenAI clients drop unknown fields, so we cast through unknown.
        ...({ cache_control: { type: "ephemeral" } } as object),
      } as never,
      { role: "user", content: buildUserPrompt(inputs) },
    ],
    tools: [EMIT_STORY_TOOL],
    tool_choice: {
      type: "function",
      function: { name: "emit_story" },
    },
    temperature: 0.8,
    max_tokens: 2000,
  });

  const msg = completion.choices[0]?.message;
  const call = msg?.tool_calls?.[0];
  if (!call || call.type !== "function" || call.function.name !== "emit_story") {
    throw new Error(
      "Story model did not return the expected emit_story tool call.",
    );
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(call.function.arguments);
  } catch (e) {
    throw new Error(
      `Story tool arguments were not valid JSON: ${(e as Error).message}`,
    );
  }

  const story = parsed as Storyline;
  if (
    !story?.title ||
    !Array.isArray(story.scenes) ||
    story.scenes.length < 5 ||
    story.scenes.length > 6
  ) {
    throw new Error("Story tool output failed shape validation.");
  }

  return story;
}
