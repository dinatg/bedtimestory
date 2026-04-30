import { cookies } from "next/headers";

const COOKIE = "bts_uid";

// Middleware (middleware.ts) ensures this cookie exists on every page request,
// so server components and route handlers can rely on it being present.
// `getUserId` is the canonical accessor.
export async function getUserId(): Promise<string | null> {
  const jar = await cookies();
  return jar.get(COOKIE)?.value ?? null;
}

// Convenience wrapper used by handlers that strictly require an identity.
export async function requireUserId(): Promise<string> {
  const id = await getUserId();
  if (!id) {
    throw new Error("Missing user cookie — middleware should have set it.");
  }
  return id;
}

// Back-compat name used by older imports.
export const getOrCreateUserId = requireUserId;
