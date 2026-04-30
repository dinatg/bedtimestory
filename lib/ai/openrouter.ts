import OpenAI from "openai";
import { env } from "@/lib/env";

export const openrouter = new OpenAI({
  apiKey: env.OPENROUTER_API_KEY,
  baseURL: env.OPENROUTER_BASE_URL,
  defaultHeaders: {
    "HTTP-Referer": env.OPENROUTER_APP_URL,
    "X-Title": env.OPENROUTER_APP_NAME,
  },
});
