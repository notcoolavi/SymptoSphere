import { NextResponse } from "next/server";
import { validCoords } from "@/lib/nearbyCare";
import { findCareServer } from "@/lib/nearbyCare.server";
import { rateLimit } from "@/lib/ratelimit";
import { clientIp, fail, readJson, sameOrigin } from "@/lib/http";

export const runtime = "nodejs";
export const maxDuration = 30;

/** POST { lat, lng } -> nearby hospitals, clinics and doctors. POST keeps coordinates out of URLs and server logs. */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail(403, "forbidden");
  if (!(await rateLimit(`nearby:${clientIp(req)}`, 30, 3600))) return fail(429, "rate_limited");

  const body = (await readJson(req, 1000)) as { lat?: unknown; lng?: unknown } | null;
  if (!body || !validCoords(body.lat, body.lng)) return fail(400, "bad_request");

  try {
    const result = await findCareServer(body.lat as number, body.lng as number);
    return NextResponse.json(result, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return fail(502, "unavailable");
  }
}
