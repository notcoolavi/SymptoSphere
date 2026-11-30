import { NextResponse } from "next/server";

/** Best available client IP. On Vercel, x-real-ip and x-forwarded-for are set by the platform, not by the caller. */
export function clientIp(req: Request): string {
  return (
    req.headers.get("x-real-ip") ||
    req.headers.get("x-vercel-forwarded-for")?.split(",")[0].trim() ||
    req.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
    "unknown"
  );
}

/**
 * Blocks browser requests that come from another website. Requests without an Origin header (curl, server to
 * server) pass: this is cost protection for the browser-facing routes, not authentication.
 */
export function sameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true;
  try { return new URL(origin).host === (req.headers.get("x-forwarded-host") || req.headers.get("host")); } catch { return false; }
}

export const fail = (status: number, error: string, extra: Record<string, unknown> = {}) =>
  NextResponse.json({ error, ...extra }, { status, headers: { "Cache-Control": "no-store" } });

/** Reads a JSON body with a size cap, so a huge request cannot tie up the function. */
export async function readJson(req: Request, maxBytes: number): Promise<unknown | null> {
  const len = Number(req.headers.get("content-length") || 0);
  if (len > maxBytes) return null;
  try {
    const text = await req.text();
    if (text.length > maxBytes) return null;
    return JSON.parse(text);
  } catch { return null; }
}
