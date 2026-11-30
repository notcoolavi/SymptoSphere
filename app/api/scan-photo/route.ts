import { NextResponse } from "next/server";
import { buildScanPrompt, looksLikeJpeg, parseScan, UPLOAD_MAX_BASE64 } from "@/lib/photo";
import { rateLimit } from "@/lib/ratelimit";
import { clientIp, fail, readJson, sameOrigin } from "@/lib/http";

export const runtime = "nodejs";
export const maxDuration = 30;

export async function POST(req: Request) {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return fail(503, "not_configured");
  if (!sameOrigin(req)) return fail(403, "forbidden");

  if (!(await rateLimit(`scan:ip:${clientIp(req)}`, 8, 3600))) return fail(429, "rate_limited");
  if (!(await rateLimit("scan:global", Number(process.env.SCAN_GLOBAL_PER_HOUR) || 300, 3600))) return fail(429, "busy");

  const body = (await readJson(req, UPLOAD_MAX_BASE64 + 2000)) as { image?: unknown; consent?: unknown } | null;
  if (!body) return fail(400, "bad_request");
  if (body.consent !== true) return fail(400, "consent_required");
  const image = body.image;
  if (typeof image !== "string" || image.length < 500 || image.length > UPLOAD_MAX_BASE64 || !looksLikeJpeg(image)) {
    return fail(400, "bad_image");
  }

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 25_000);
  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      signal: ctrl.signal,
      headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({
        model: process.env.ANTHROPIC_MODEL || "claude-sonnet-5-5",
        max_tokens: 400,
        messages: [{
          role: "user",
          content: [
            { type: "image", source: { type: "base64", media_type: "image/jpeg", data: image } },
            { type: "text", text: buildScanPrompt() },
          ],
        }],
      }),
    });
    if (!res.ok) return fail(502, "scan_failed");
    const data = await res.json();
    const text = (data.content ?? []).filter((b: { type: string }) => b.type === "text").map((b: { text: string }) => b.text).join("\n");
    return NextResponse.json(parseScan(text), { headers: { "Cache-Control": "no-store" } });
  } catch {
    return fail(502, "scan_failed");
  } finally {
    clearTimeout(timer);
  }
}
