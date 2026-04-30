import { z } from "zod";

const Env = z.object({
  OPENROUTER_API_KEY: z.string().min(1, "OPENROUTER_API_KEY is required"),
  OPENROUTER_BASE_URL: z.string().url().default("https://openrouter.ai/api/v1"),
  OPENROUTER_APP_URL: z.string().default("http://localhost:3000"),
  OPENROUTER_APP_NAME: z.string().default("Bedtime Stories"),

  MODEL_STORY: z.string().default("anthropic/claude-sonnet-4.5"),
  MODEL_IMAGE: z.string().default("google/gemini-2.5-flash-image"),
  MODEL_TRANSCRIBE: z.string().default("google/gemini-2.5-flash"),

  DATABASE_URL: z.string().default("file:./dev.db"),
});

export const env = Env.parse({
  OPENROUTER_API_KEY: process.env.OPENROUTER_API_KEY,
  OPENROUTER_BASE_URL: process.env.OPENROUTER_BASE_URL,
  OPENROUTER_APP_URL: process.env.OPENROUTER_APP_URL,
  OPENROUTER_APP_NAME: process.env.OPENROUTER_APP_NAME,
  MODEL_STORY: process.env.MODEL_STORY,
  MODEL_IMAGE: process.env.MODEL_IMAGE,
  MODEL_TRANSCRIBE: process.env.MODEL_TRANSCRIBE,
  DATABASE_URL: process.env.DATABASE_URL,
});
