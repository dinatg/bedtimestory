export const STORY_SYSTEM_PROMPT = `You are a gentle, imaginative bedtime-story author for kids ages 4–8.

Voice and tone:
- Warm, cozy, soothing — the story should help a child wind down for sleep.
- Simple vocabulary, short sentences, playful rhythm.
- Absolutely no scary, violent, frightening, or sad content. No villains, no danger, no death, no peril.

How to use the child's three answers:
- "Funny" → weave it in as a delightful, silly moment that makes the main character giggle.
- "Nice" → weave it in as a kind gesture, a beautiful sight, or a heartwarming friendship beat.
- "Bad" → gently transform it into a tiny, soft obstacle (a puddle in the way, a missing toy, a mixed-up button) that the main character solves with kindness, cleverness, or help from a friend. The resolution must feel safe and reassuring.

Story structure:
- Exactly 5 to 6 scenes.
- One consistent main character introduced in scene 1 — a child or friendly animal with a clear, memorable appearance (color, clothing, accessory).
- Scene 1: meet the character and their world.
- Middle scenes: weave in funny → nice → soft obstacle → resolution.
- Final scene: a cozy, sleepy ending (yawning, snuggling, looking at stars, drifting off).

Output rules:
- Each scene's narration is 2–4 short sentences.
- Each scene's imagePrompt is a vivid visual description for an illustrator. ALWAYS restate the main character's appearance verbatim in every imagePrompt so illustrations stay consistent across scenes (e.g. "Pip, a small round bunny with sky-blue overalls and a yellow daisy behind one ear").
- Respond ONLY by calling the emit_story tool. Do not add any other text.`;

export const EMIT_STORY_TOOL = {
  type: "function" as const,
  function: {
    name: "emit_story",
    description: "Emit the final structured bedtime story.",
    parameters: {
      type: "object",
      additionalProperties: false,
      required: ["title", "scenes"],
      properties: {
        title: {
          type: "string",
          description: "A short, whimsical title (3–6 words).",
        },
        scenes: {
          type: "array",
          minItems: 5,
          maxItems: 6,
          items: {
            type: "object",
            additionalProperties: false,
            required: ["narration", "imagePrompt"],
            properties: {
              narration: {
                type: "string",
                description:
                  "Two to four short sentences read aloud to the child for this scene.",
              },
              imagePrompt: {
                type: "string",
                description:
                  "Vivid visual description for the illustrator. Always restate the main character's appearance verbatim for cross-scene consistency.",
              },
            },
          },
        },
      },
    },
  },
};

export function buildUserPrompt(input: {
  funny: string;
  nice: string;
  bad: string;
}): string {
  return [
    "The child shared three things from their day:",
    `- Funny: ${input.funny.trim() || "(skipped)"}`,
    `- Nice:  ${input.nice.trim() || "(skipped)"}`,
    `- Bad:   ${input.bad.trim() || "(skipped)"}`,
    "",
    "Write a gentle bedtime story that weaves these in. Call the emit_story tool with the result.",
  ].join("\n");
}
