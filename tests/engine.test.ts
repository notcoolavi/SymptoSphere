import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { predictDiseases, posterior, TEMPERATURE, DISEASE_DB, MODEL_INFO } from "../lib/diseaseData";

test("posteriors sum to one", () => {
  const s = posterior(["high_fever", "sore_throat"]).reduce((a, b) => a + b.post, 0);
  assert.ok(Math.abs(s - 1) < 1e-9);
});
test("temperature is a sane fitted value", () => assert.ok(TEMPERATURE >= 1 && TEMPERATURE <= 4));
test("every result explains itself with positive, sorted contributions", () => {
  const r = predictDiseases(["high_fever", "sore_throat", "swollen_tonsils", "white_patches_on_throat"]);
  assert.ok(r.length > 0);
  for (const res of r) {
    assert.ok(res.contributions.length === res.matchedSymptoms.length);
    for (let i = 1; i < res.contributions.length; i++) assert.ok(res.contributions[i - 1].weight >= res.contributions[i].weight);
  }
  assert.ok(r[0].contributions[0].weight > 0);
});
test("specific symptoms outweigh generic ones in the explanation", () => {
  const top = predictDiseases(["fatigue", "white_patches_on_throat", "sore_throat"])[0];
  assert.equal(top.contributions[0].symptom, "white_patches_on_throat");
});
test("a missing symptom list never produces NaN", () => {
  for (const r of predictDiseases(["not_a_symptom", "fatigue"])) assert.ok(Number.isFinite(r.score));
});
test("scores are integers between 1 and 100", () => {
  for (const r of predictDiseases(["cough", "high_fever", "chills"])) assert.ok(Number.isInteger(r.score) && r.score >= 1 && r.score <= 100);
});
test("committed metrics meet quality floors and match the model", () => {
  const m = JSON.parse(fs.readFileSync(new URL("../data/metrics.json", import.meta.url), "utf8"));
  assert.equal(m.model.conditions, MODEL_INFO.diseases);
  assert.equal(m.model.temperature, TEMPERATURE);
  assert.ok(m.diagnosis.calibrated.top3 >= 0.9, "top-3 accuracy regressed");
  assert.ok(m.diagnosis.calibrated.ece <= 0.06, "calibration regressed");
  assert.ok(m.diagnosis.confidenceTiers.high.top3 >= 0.95, "high-confidence results are not reliable enough");
  assert.ok(m.nlp.typoStressTest.rate >= 0.85);
  assert.ok(Object.keys(DISEASE_DB).length === m.model.conditions);
});
