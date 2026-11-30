import { test } from "node:test";
import assert from "node:assert/strict";
import { DISEASE_DB } from "../lib/diseaseData";
import { WIKI_TITLES, cleanSummary, parseWikiSummary } from "../lib/wiki";
import { emergencyFor } from "../lib/emergency";
import { rateLimit } from "../lib/ratelimit";
import { orderForDisplay, parseGooglePlaces, validCoords, CareSite } from "../lib/nearbyCare";
import { sameOrigin, clientIp } from "../lib/http";

test("every condition has a Wikipedia title and no stray titles exist", () => {
  const names = Object.keys(DISEASE_DB);
  assert.deepEqual(names.filter(n => !WIKI_TITLES[n]), []);
  assert.deepEqual(Object.keys(WIKI_TITLES).filter(n => !(n in DISEASE_DB)), []);
});
test("summary keeps descriptive sentences and drops treatment sentences", () => {
  const out = cleanSummary("Asthma (/ˈæzmə/) is a long-term inflammatory disease of the airways of the lungs. It is treated with an inhaler and corticosteroids. Symptoms include variable episodes of wheezing and shortness of breath.");
  assert.ok(out && out.startsWith("Asthma is a long-term"));
  assert.ok(!/inhaler|corticosteroid|\(/.test(out!));
});
test("summary is null when nothing safe remains", () => assert.equal(cleanSummary("Treatment involves antibiotics and a hospital stay for several days."), null));
test("wiki payloads: disambiguation and foreign links are rejected", () => {
  assert.equal(parseWikiSummary({ type: "disambiguation", title: "X" }), null);
  assert.equal(parseWikiSummary({ type: "standard", title: "X", extract: "x".repeat(60), content_urls: { desktop: { page: "https://evil.example/x" } } }), null);
  const ok = parseWikiSummary({ type: "standard", title: "Gout", extract: "Gout is a form of inflammatory arthritis characterised by recurrent attacks of a red, tender, hot, and swollen joint.", content_urls: { desktop: { page: "https://en.wikipedia.org/wiki/Gout" } } });
  assert.equal(ok?.title, "Gout");
});
test("emergency numbers by time zone", () => {
  assert.equal(emergencyFor("Asia/Kolkata").general, "112");
  assert.equal(emergencyFor("Asia/Kolkata").ambulance, "108");
  assert.equal(emergencyFor("America/New_York").general, "911");
  assert.equal(emergencyFor("Europe/London").general, "999");
  assert.equal(emergencyFor("Australia/Sydney").general, "000");
  assert.equal(emergencyFor("Europe/Paris").general, "112");
  assert.equal(emergencyFor("Africa/Nairobi").country, null);
});
test("rate limiter blocks after the limit (memory backend)", async () => {
  const k = "t-" + Math.random();
  const res: boolean[] = [];
  for (let i = 0; i < 4; i++) res.push(await rateLimit(k, 3, 60));
  assert.deepEqual(res, [true, true, true, false]);
});
test("coordinate validation", () => {
  assert.equal(validCoords(28.6, 77.2), true);
  for (const [a, b] of [[91, 0], [0, 181], [NaN, 1], ["1", 2], [undefined, undefined]] as const) assert.equal(validCoords(a, b), false);
});
test("urgent searches list emergency hospitals first", () => {
  const mk = (id: string, kind: CareSite["kind"], d: number, emergency?: boolean): CareSite => ({ id, name: id, kind, lat: 0, lng: 0, distanceKm: d, emergency, source: "osm" });
  const out = orderForDisplay([mk("clinic", "clinic", 0.2), mk("hosp", "hospital", 3), mk("er", "hospital", 5, true)], true).map(s => s.id);
  assert.deepEqual(out, ["er", "hosp", "clinic"]);
  assert.deepEqual(orderForDisplay([mk("a", "clinic", 1)], false).map(s => s.id), ["a"]);
});
test("google places parsing skips entries without coordinates", () => {
  const r = parseGooglePlaces({ places: [{ id: "1", displayName: { text: "A" }, location: { latitude: 1, longitude: 1 }, types: ["hospital"] }, { id: "2" }] }, 1, 1);
  assert.equal(r.length, 1); assert.equal(r[0].kind, "hospital");
});
test("same-origin check", () => {
  const mk = (h: Record<string, string>) => new Request("https://x.test/api", { headers: h });
  assert.equal(sameOrigin(mk({})), true);
  assert.equal(sameOrigin(mk({ origin: "https://x.test", host: "x.test" })), true);
  assert.equal(sameOrigin(mk({ origin: "https://evil.test", host: "x.test" })), false);
  assert.equal(clientIp(mk({ "x-forwarded-for": "1.2.3.4, 5.6.7.8" })), "1.2.3.4");
});
