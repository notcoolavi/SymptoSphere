import { NextResponse } from "next/server";
import { DISEASE_DB } from "@/lib/diseaseData";
import { fetchConditionInfo } from "@/lib/wiki";
import { rateLimit } from "@/lib/ratelimit";
import { clientIp, fail, sameOrigin } from "@/lib/http";

export const runtime = "nodejs";

/** GET ?name=Common%20Cold -> a short Wikipedia summary. Only names from our own database are accepted. */
export async function GET(req: Request) {
  if (!sameOrigin(req)) return fail(403, "forbidden");
  const name = new URL(req.url).searchParams.get("name") ?? "";
  if (!Object.prototype.hasOwnProperty.call(DISEASE_DB, name)) return fail(400, "unknown_condition");
  if (!(await rateLimit(`info:${clientIp(req)}`, 120, 3600))) return fail(429, "rate_limited");

  try {
    const info = await fetchConditionInfo(name);
    if (!info) return fail(404, "not_found");
    return NextResponse.json(info, { headers: { "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800" } });
  } catch {
    return fail(502, "unavailable");
  }
}
