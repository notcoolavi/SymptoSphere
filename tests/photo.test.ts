import { test } from "node:test";
import assert from "node:assert/strict";
import { VISUAL_SIGNS, parseScan, validatePhoto, looksLikeJpeg, allowRequest, buildScanPrompt } from "../lib/photo";
import { isScorable } from "../lib/diseaseData";

test("every visible sign the scanner can report exists in the symptom database", () => {
  assert.deepEqual(Object.keys(VISUAL_SIGNS).filter(s => !isScorable(s)), []);
});
test("parseScan keeps only allowed signs and ignores invented ones", () => {
  const r = parseScan('Here: {"quality":"ok","signs":["rash","redness","cancer","melanoma"],"notes":"Red patch on forearm"}');
  assert.deepEqual(r.signs, ["rash", "redness"]);
  assert.equal(r.quality, "ok");
});
test("poor or non-body photos return no signs", () => {
  assert.deepEqual(parseScan('{"quality":"poor","signs":["rash"],"notes":"blurry"}').signs, []);
  assert.deepEqual(parseScan('{"quality":"not_skin","signs":["rash"]}').signs, []);
});
test("garbage model output is handled safely", () => {
  for (const t of ["", "I think this is eczema", "{broken json", '{"signs":"rash"}']) {
    const r = parseScan(t);
    assert.deepEqual(r.signs, []);
  }
});
test("notes are cleaned and capped", () => {
  const r = parseScan(JSON.stringify({ quality: "ok", signs: ["rash"], notes: "<script>x</script>" + "a".repeat(500) }));
  assert.ok(!/[<>]/.test(r.notes));
  assert.ok(r.notes.length <= 240);
});
test("file validation", () => {
  assert.equal(validatePhoto({ type: "image/jpeg", size: 50_000 }), null);
  assert.ok(validatePhoto({ type: "application/pdf", size: 50_000 }));
  assert.ok(validatePhoto({ type: "image/png", size: 11 * 1024 * 1024 }));
  assert.ok(validatePhoto({ type: "image/png", size: 10 }));
});
test("jpeg signature check", () => {
  assert.equal(looksLikeJpeg("/9j/4AAQ"), true);
  assert.equal(looksLikeJpeg("iVBORw0KGgo"), false);
});
test("rate limiter blocks after the limit and recovers after the window", () => {
  const t = 1_000_000;
  for (let i = 0; i < 3; i++) assert.equal(allowRequest("k1", t + i, 3, 1000), true);
  assert.equal(allowRequest("k1", t + 5, 3, 1000), false);
  assert.equal(allowRequest("k1", t + 5000, 3, 1000), true);
});
test("prompt forbids diagnosing and lists allowed signs", () => {
  const p = buildScanPrompt();
  assert.ok(/Do NOT name or guess any disease/.test(p));
  assert.ok(p.includes("white_patches_on_throat"));
});
