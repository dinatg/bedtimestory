import { NextResponse, type NextRequest } from "next/server";

const COOKIE = "bts_uid";
const ONE_YEAR = 60 * 60 * 24 * 365;

export function middleware(req: NextRequest) {
  const existing = req.cookies.get(COOKIE)?.value;
  if (existing) return NextResponse.next();

  const id = crypto.randomUUID();
  const res = NextResponse.next();
  res.cookies.set(COOKIE, id, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: ONE_YEAR,
  });
  // Mirror onto the incoming request so the same response cycle can read it.
  req.cookies.set(COOKIE, id);
  return res;
}

export const config = {
  matcher: ["/((?!_next|favicon.ico|.*\\.(?:png|jpg|jpeg|gif|svg|mp3|webp)$).*)"],
};
