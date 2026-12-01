import { NextResponse } from "next/server";
import { MODEL_INFO, TEMPERATURE } from "@/lib/diseaseData";
import { rateLimitBackend } from "@/lib/ratelimit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Liveness and configuration check. Reports which optional services are switched on, never any secret values. */
export function GET() {
  return NextResponse.json({
    status: "ok",
    model: { conditions: MODEL_INFO.diseases, symptoms: MODEL_INFO.symptoms, learnedData: MODEL_INFO.learned, temperature: TEMPERATURE },
    services: {
      photoScan: Boolean(process.env.GEMINI_API_KEY || process.env.ANTHROPIC_API_KEY),
      nearbyCare: process.env.GOOGLE_PLACES_KEY ? "google+osm" : "osm",
      rateLimit: rateLimitBackend(),
    },
    region: process.env.VERCEL_REGION ?? null,
  }, { headers: { "Cache-Control": "no-store" } });
}
