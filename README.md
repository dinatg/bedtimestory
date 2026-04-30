# Bedtime Stories

A kid-friendly Next.js app that turns three voice answers about a child's day
("something funny", "something nice", "something a little tricky") into a
personalized illustrated bedtime story slideshow with gentle background music
and narration.

## Stack

- Next.js 16 (App Router) + TypeScript + Tailwind v4
- Single AI gateway: **OpenRouter** (one API key for everything)
  - Story → `anthropic/claude-sonnet-4.5`
  - Illustrations → `google/gemini-2.5-flash-image-preview` (Nano Banana)
  - Speech-to-text → `google/gemini-2.5-flash` (multimodal audio input)
- Narration: browser `speechSynthesis` (free, client-side, no extra provider)
- Prisma + SQLite for persistence; PNG illustrations saved under `public/stories/`

## Setup

```bash
cp .env.local.example .env.local
# edit .env.local and paste your OPENROUTER_API_KEY (https://openrouter.ai/keys)

npm install
npx prisma migrate dev --name init   # only on first run
npm run dev
```

Open <http://localhost:3000>.

### Background music

Drop three royalty-free instrumental loops into `public/music/`:

- `lullaby-1.mp3`
- `lullaby-2.mp3`
- `lullaby-3.mp3`

The app auto-rotates between them per story. Until they exist, the slideshow
still plays — only the background music will be silent.

## Project layout

```
app/
  page.tsx                       Landing
  new/page.tsx                   3-step voice prompt flow
  story/[id]/page.tsx            Slideshow player
  library/page.tsx               Saved stories
  api/transcribe/route.ts        Audio → text (OpenRouter multimodal)
  api/stories/route.ts           Create + list
  api/stories/[id]/route.ts      Read one
  api/stories/[id]/status/route.ts   SSE progress stream
  api/health/route.ts            Smoke test

lib/
  ai/openrouter.ts               Shared OpenAI SDK client → OpenRouter
  ai/story.ts                    Storyline generation (Claude via OpenRouter)
  ai/image.ts                    Scene image generation (Gemini Image)
  ai/transcribe.ts               Audio transcription
  prompts/story.ts               System prompt + emit_story tool schema
  pipeline/orchestrator.ts       End-to-end generation pipeline
  pipeline/progress.ts           In-process SSE event bus
  storage/localDisk.ts           Saves PNGs under public/stories/<id>/
  speech/voices.ts, speak.ts     Client-side narration via SpeechSynthesis
  userId.ts                      Cookie UUID (anonymous identity)
  db.ts, env.ts                  Prisma client + zod env loader

components/
  ui/{BigButton,MicButton,PastelCard}.tsx
  flow/{PromptStep,ProgressStars}.tsx
  player/{StoryPlayer,SceneFrame,BackgroundMusic}.tsx
  library/StoryCard.tsx
  bg/FloatingClouds.tsx
```
