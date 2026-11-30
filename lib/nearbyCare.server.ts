import "server-only";
import { CareResult, CareSite, haversineKm, parseGooglePlaces, parseOverpass } from "./nearbyCare";

const DEFAULT_MIRRORS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
  "https://overpass.private.coffee/api/interpreter",
];
const mirrors = () => (process.env.OVERPASS_URLS ? process.env.OVERPASS_URLS.split(",").map(s => s.trim()).filter(Boolean) : DEFAULT_MIRRORS);

async function timed(url: string, init: RequestInit, ms: number): Promise<Response> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), ms);
  try { return await fetch(url, { ...init, signal: ctrl.signal, cache: "no-store" }); } finally { clearTimeout(timer); }
}

/** Tries each public Overpass server in turn, so one overloaded mirror does not break the feature. */
export async function fetchOsmCare(lat: number, lng: number, radiusM: number): Promise<CareSite[]> {
  const q = `[out:json][timeout:12];(
    node["amenity"~"^(hospital|clinic|doctors)$"](around:${radiusM},${lat},${lng});
    way["amenity"~"^(hospital|clinic|doctors)$"](around:${radiusM},${lat},${lng});
    node["healthcare"~"^(hospital|clinic|doctor)$"](around:${radiusM},${lat},${lng});
  );out center tags 80;`;
  let lastErr = "no mirrors";
  for (const url of mirrors()) {
    try {
      const res = await timed(url, {
        method: "POST", body: "data=" + encodeURIComponent(q),
        headers: { "Content-Type": "application/x-www-form-urlencoded", "User-Agent": "SymptoSphere/1.0 (student project)" },
      }, 9000);
      if (!res.ok) { lastErr = `${url} -> ${res.status}`; continue; }
      const json = await res.json();
      if (!Array.isArray(json?.elements)) { lastErr = `${url} -> unexpected body`; continue; }
      return parseOverpass(json, lat, lng);
    } catch (e) { lastErr = `${url} -> ${e instanceof Error ? e.name : "error"}`; }
  }
  throw new Error(`Overpass unavailable (${lastErr})`);
}

export async function fetchGoogleCare(lat: number, lng: number, key: string, radiusM: number): Promise<CareSite[]> {
  const res = await timed("https://places.googleapis.com/v1/places:searchNearby", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": key,
      "X-Goog-FieldMask": "places.id,places.displayName,places.formattedAddress,places.nationalPhoneNumber,places.location,places.types",
    },
    body: JSON.stringify({
      includedTypes: ["hospital", "doctor"],
      maxResultCount: 20,
      locationRestriction: { circle: { center: { latitude: lat, longitude: lng }, radius: radiusM } },
    }),
  }, 8000);
  if (!res.ok) throw new Error(`Google Places error (${res.status})`);
  return parseGooglePlaces(await res.json(), lat, lng);
}

// Small in-memory cache: people in the same neighbourhood get the same answer without hitting the free servers again.
const cache = new Map<string, { at: number; value: CareResult }>();
const TTL_MS = 10 * 60 * 1000;

/** Google when GOOGLE_PLACES_KEY is set and works, otherwise OpenStreetMap. Widens the search if the first radius is sparse. */
export async function findCareServer(lat: number, lng: number): Promise<CareResult> {
  const key = `${lat.toFixed(3)},${lng.toFixed(3)}`;
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < TTL_MS) return hit.value;

  const gkey = process.env.GOOGLE_PLACES_KEY;
  let value: CareResult | null = null;
  if (gkey) {
    try {
      const sites = await fetchGoogleCare(lat, lng, gkey, 8000);
      if (sites.length) value = { sites: sites.slice(0, 12), source: "google", radiusKm: 8 };
    } catch { /* fall back to OpenStreetMap */ }
  }
  if (!value) {
    let sites = await fetchOsmCare(lat, lng, 6000), radius = 6;
    if (sites.length < 3) { sites = await fetchOsmCare(lat, lng, 15000); radius = 15; }
    // The search area is a circle around the point, so the farthest results can fall slightly outside it. Drop those.
    sites = sites.filter(s => haversineKm(lat, lng, s.lat, s.lng) <= radius + 0.5);
    value = { sites: sites.slice(0, 12), source: "osm", radiusKm: radius };
  }
  cache.set(key, { at: Date.now(), value });
  if (cache.size > 200) cache.delete(cache.keys().next().value as string);
  return value;
}
