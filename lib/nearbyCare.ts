/**
 * Finds hospitals, clinics and doctors near the user.
 *
 * The browser never talks to the map providers. It POSTs its coordinates to /api/nearby, and the server
 * (lib/nearbyCare.server.ts) queries OpenStreetMap Overpass, or Google Places when GOOGLE_PLACES_KEY is set.
 * This file holds the pieces shared by both sides: types, distance maths and response parsing.
 */
export interface CareSite {
  id: string;
  name: string;
  kind: "hospital" | "clinic" | "doctor" | "emergency";
  lat: number;
  lng: number;
  distanceKm: number;
  address?: string;
  phone?: string;
  hours?: string;
  /** OpenStreetMap says this site has an emergency department. */
  emergency?: boolean;
  source: "osm" | "google";
}

export interface CareResult { sites: CareSite[]; source: "osm" | "google"; radiusKm: number }

export const EMERGENCY_NUMBERS = { general: "112", ambulance: "108" }; // India defaults; see lib/emergency.ts for other countries

export function haversineKm(aLat: number, aLng: number, bLat: number, bLng: number): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(bLat - aLat), dLng = toRad(bLng - aLng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(aLat)) * Math.cos(toRad(bLat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function normalizePhone(raw?: string): string | undefined {
  if (!raw) return undefined;
  const first = raw.split(/[;,/]/)[0].trim();
  const cleaned = first.replace(/[^\d+]/g, "");
  return cleaned.length >= 7 ? cleaned : undefined;
}

function osmAddress(t: Record<string, string>): string | undefined {
  const parts = [t["addr:housenumber"], t["addr:street"], t["addr:suburb"] || t["addr:neighbourhood"], t["addr:city"], t["addr:postcode"]].filter(Boolean);
  return parts.length ? parts.join(", ") : undefined;
}

/** Parses an Overpass JSON response. Exported for testing. */
export function parseOverpass(json: unknown, fromLat: number, fromLng: number): CareSite[] {
  const els: any[] = Array.isArray((json as any)?.elements) ? (json as any).elements : [];
  const sites: CareSite[] = [];
  for (const el of els) {
    const t = el.tags || {};
    const lat = el.lat ?? el.center?.lat, lng = el.lon ?? el.center?.lon;
    if (typeof lat !== "number" || typeof lng !== "number") continue;
    const amenity = t.amenity, healthcare = t.healthcare;
    const kind: CareSite["kind"] | null =
      amenity === "hospital" ? "hospital" :
      amenity === "clinic" || healthcare === "clinic" ? "clinic" :
      amenity === "doctors" || healthcare === "doctor" ? "doctor" : null;
    if (!kind) continue;
    const name = t.name || t["name:en"];
    if (!name) continue;
    sites.push({
      id: `osm-${el.type}-${el.id}`, name, kind, lat, lng,
      distanceKm: haversineKm(fromLat, fromLng, lat, lng),
      address: osmAddress(t),
      phone: normalizePhone(t.phone || t["contact:phone"]),
      hours: typeof t.opening_hours === "string" ? t.opening_hours.slice(0, 120) : undefined,
      emergency: t.emergency === "yes" ? true : undefined,
      source: "osm",
    });
  }
  return dedupe(sites).sort((a, b) => a.distanceKm - b.distanceKm);
}

/** Parses a Google Places (New) searchNearby response. Exported for testing. */
export function parseGooglePlaces(json: unknown, fromLat: number, fromLng: number): CareSite[] {
  const places: any[] = Array.isArray((json as any)?.places) ? (json as any).places : [];
  return places
    .filter(p => typeof p?.location?.latitude === "number" && typeof p?.location?.longitude === "number")
    .map((p): CareSite => ({
      id: `g-${p.id}`,
      name: p.displayName?.text ?? "Unnamed",
      kind: (p.types || []).includes("hospital") ? "hospital" : "doctor",
      lat: p.location.latitude, lng: p.location.longitude,
      distanceKm: haversineKm(fromLat, fromLng, p.location.latitude, p.location.longitude),
      address: p.formattedAddress,
      phone: normalizePhone(p.nationalPhoneNumber),
      source: "google",
    }))
    .sort((a, b) => a.distanceKm - b.distanceKm);
}

export function dedupe(sites: CareSite[]): CareSite[] {
  const seen = new Set<string>();
  return sites.filter(s => {
    const key = `${s.name.toLowerCase()}|${s.lat.toFixed(4)}|${s.lng.toFixed(4)}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/** Orders results for display. When the situation looks urgent, hospitals (emergency departments first) lead. */
export function orderForDisplay(sites: CareSite[], urgent: boolean): CareSite[] {
  if (!urgent) return sites;
  const rank = (s: CareSite) => (s.kind === "hospital" ? (s.emergency ? 0 : 1) : 2);
  return [...sites].sort((a, b) => rank(a) - rank(b) || a.distanceKm - b.distanceKm);
}

export function validCoords(lat: unknown, lng: unknown): lat is number {
  return typeof lat === "number" && typeof lng === "number" && Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180;
}

/** Browser helper: asks our own API route for nearby care. Coordinates are sent in the body so they stay out of URLs and logs. */
export async function findCare(lat: number, lng: number): Promise<CareResult> {
  const res = await fetch("/api/nearby", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ lat, lng }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = data?.error === "rate_limited" ? "Too many searches in a short time. Please wait a minute and try again."
      : data?.error === "unavailable" ? "The map services are not responding right now. Please try again, or search for a hospital in your maps app."
      : "Could not search for nearby care. Please try again.";
    throw new Error(msg);
  }
  return data as CareResult;
}
