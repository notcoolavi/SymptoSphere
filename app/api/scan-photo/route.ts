import { NextResponse } from "next/server";
import { buildScanPrompt, looksLikeJpeg, parseScan, UPLOAD_MAX_BASE64 } from "@/lib/photo";
import { rateLimit } from "@/lib/ratelimit";
import { clientIp, fail, readJson, sameOrigin } from "@/lib/http";

export const runtime = "nodejs";
export const maxDuration = 30;

/**
 * Models tried in order. Set GEMINI_MODELS (comma-separated) to override the whole list,
 * or GEMINI_MODEL to put one model first. Model names must match AI Studio exactly.
 */
function geminiModels(): string[] {
  const fromList = (process.env.GEMINI_MODELS ?? "").split(",").map((m) => m.trim()).filter(Boolean);
  const first = process.env.GEMINI_MODEL?.trim();
  const defaults = ["gemini-3.8-flash", "gemini-3.6-flash", "gemini-3.1-flash-lite"];
  return Array.from(new Set([...(first ? [first] : []), ...(fromList.length ? fromList : defaults)]));
}

const PER_ATTEMPT_MS = 9_000; // a slow or hung model must not eat the whole budget
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Calls Google Gemini (free tier works). On any failure (busy, rate limited, missing model,
 * timeout, network error) it moves straight to the next model. If every model fails with a
 * temporary error, it makes one more pass over the list after a short jittered pause.
 * Returns the model's text reply, or null if nothing worked.
 */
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
      maxOutputTokens: 2048,
      temperature: 0,
      responseMimeType: "application/json",
    },
  });

  const models = geminiModels();
  for (let pass = 0; pass < 2; pass++) {
    let sawTemporary = false;

    for (const model of models) {
      if (signal.aborted) return null;

      // Per-attempt timeout that also follows the overall request signal.
      const attemptCtrl = new AbortController();
      const onAbort = () => attemptCtrl.abort();
      signal.addEventListener("abort", onAbort);
      const attemptTimer = setTimeout(() => attemptCtrl.abort(), PER_ATTEMPT_MS);

      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
          { method: "POST", signal: attemptCtrl.signal, headers: { "content-type": "application/json", "x-goog-api-key": key }, body },
        );
        if (res.ok) {
          const data = await res.json();
          const cand = data?.candidates?.[0];
          const parts = cand?.content?.parts ?? [];
          const text = parts.map((p: { text?: string }) => p.text ?? "").join("\n").trim();
          if (text) {
            console.log(`Gemini scan ok (${model})`);
            return text;
          }
          console.error(`Gemini scan empty reply (${model}), finishReason:`, cand?.finishReason);
          sawTemporary = true;
          continue; // empty or blocked reply: try the next model
        }
        console.error(`Gemini scan failed (${model}):`, res.status, (await res.text()).slice(0, 300));
        if (res.status === 429 || res.status >= 500) sawTemporary = true;
        // Whatever the status (503, 429, 404, 403...), go to the next model right away.
      } catch (err) {
        if (signal.aborted) return null; // overall deadline reached
        console.error(`Gemini scan error (${model}):`, err instanceof Error ? err.message : err);
        sawTemporary = true; // per-attempt timeout or network error: try the next model
      } finally {
        clearTimeout(attemptTimer);
        signal.removeEventListener("abort", onAbort);
      }
    }

    // Everything failed. Only worth another pass if the errors look temporary.
    if (!sawTemporary || pass === 1) break;
    await sleep(700 + Math.floor(Math.random() * 600));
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
