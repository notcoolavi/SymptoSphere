import { NextResponse } from "next/server";
import { buildScanPrompt, looksLikeJpeg, parseScan, UPLOAD_MAX_BASE64 } from "@/lib/photo";
import { rateLimit } from "@/lib/ratelimit";
import { clientIp, fail, readJson, sameOrigin } from "@/lib/http";

export const runtime = "nodejs";
export const maxDuration = 30;

/** Models tried in order. If one is overloaded (503), rate limited (429) or unavailable (404), the next is used. */
function geminiModels(): string[] {
  const first = process.env.GEMINI_MODEL?.trim();
  const defaults = ["gemini-3.8-flash", "gemini-3.6-flash", "gemini-3.1-flash-lite"];
  return Array.from(new Set([...(first ? [first] : []), ...defaults]));
}

/** Calls Google Gemini (free tier works). Returns the model's text reply, or null on failure. */
async function scanWithGemini(key: string, image: string, signal: AbortSignal): Promise<string | null> {
  const body = JSON.stringify({
    contents: [{
      role: "user",
      parts: [
        { inline_data: { mime_type: "image/jpeg", data: image } },
        { text: buildScanPrompt() },
      ],
    }],
    generationConfig: {
      // Generous budget: newer Gemini models may spend tokens "thinking" before they write the JSON.
      maxOutputTokens: 1500,
      temperature: 0,
      responseMimeType: "application/json",
    },
  });

  for (const model of geminiModels()) {
    // Up to two tries per model, only retrying when Google says it is busy.
    for (let attempt = 0; attempt < 2; attempt++) {
      if (signal.aborted) return null;
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
        { method: "POST", signal, headers: { "content-type": "application/json", "x-goog-api-key": key }, body },
      );
      if (res.ok) {
        const data = await res.json();
        const parts = data?.candidates?.[0]?.content?.parts ?? [];
        return parts.map((p: { text?: string }) => p.text ?? "").join("\n");
      }
      console.error(`Gemini scan failed (${model}):`, res.status, (await res.text()).slice(0, 300));
      if (res.status === 503 && attempt === 0) { await new Promise(r => setTimeout(r, 1200)); continue; }
      break; // 404, 429, 403 etc: move on to the next model
    }
  }
  return null;
}

/** Original Anthropic path, kept as a fallback when only ANTHROPIC_API_KEY is set. */
async function scanWithAnthropic(key: string, image: string, signal: AbortSignal): Promise<string | null> {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    signal,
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
  if (!res.ok) return null;
  const data = await res.json();
  return (data.content ?? []).filter((b: { type: string }) => b.type === "text").map((b: { text: string }) => b.text).join("\n");
}

export async function POST(req: Request) {
  const geminiKey = process.env.GEMINI_API_KEY;
  const anthropicKey = process.env.ANTHROPIC_API_KEY;
  if (!geminiKey && !anthropicKey) return fail(503, "not_configured");
  if (!sameOrigin(req)) return fail(403, "forbidden");

  // Free Gemini limits are small (per project, per minute and per day), so keep these modest.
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
    const text = geminiKey
      ? await scanWithGemini(geminiKey, image, ctrl.signal)
      : await scanWithAnthropic(anthropicKey as string, image, ctrl.signal);
    if (text === null) return fail(502, "scan_failed");
    return NextResponse.json(parseScan(text), { headers: { "Cache-Control": "no-store" } });
  } catch {
    return fail(502, "scan_failed");
  } finally {
    clearTimeout(timer);
  }
}
