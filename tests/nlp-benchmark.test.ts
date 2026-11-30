import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { extractSymptoms, fixTypos, editDistance } from "../lib/nlp";

type Case = { text: string; present: string[]; absent: string[] };
const load = (f: string) => JSON.parse(fs.readFileSync(new URL(`./fixtures/${f}`, import.meta.url), "utf8")) as Case[];

function f1(cases: Case[]) {
  let tp = 0, fp = 0, fn = 0;
  for (const c of cases) {
    const p = new Set(extractSymptoms(c.text).present), g = new Set(c.present);
    for (const x of g) p.has(x) ? tp++ : fn++;
    for (const x of p) if (!g.has(x)) fp++;
  }
  return { precision: tp / (tp + fp), recall: tp / (tp + fn) };
}

test("development set stays above 95% precision and recall", () => {
  const r = f1(load("nlp-cases.json"));
  assert.ok(r.precision >= 0.95 && r.recall >= 0.95, JSON.stringify(r));
});
test("held-out regression set stays above 95% precision and recall", () => {
  const r = f1(load("nlp-heldout.json"));
  assert.ok(r.precision >= 0.95 && r.recall >= 0.95, JSON.stringify(r));
});
test("typo repair leaves ordinary sentences alone", () => {
  const benign = [
    "Hello there, how are you today", "I started feeling this way about three weeks ago after travelling to Mumbai",
    "My mother says that the doctor told her to rest", "Please help me understand what is happening",
    "Nothing else seems wrong, everything feels normal otherwise", "Thanks, that was really helpful yesterday",
    "I live in Delhi with my family and friends", "Could you explain the results again?",
    "since morning there is something strange", "my daughter is eight years old and plays football",
  ];
  for (const t of benign) {
    const r = extractSymptoms(t);
    assert.deepEqual([r.present, r.absent, r.corrected], [[], [], {}], t);
  }
});
test("common misspellings are repaired", () => {
  assert.equal(fixTypos("nausia").text, "nausea");
  assert.equal(fixTypos("diarhea").text, "diarrhea");
  assert.equal(fixTypos("headake").text, "headache");
});
test("short words are never changed", () => assert.equal(fixTypos("nos dizy").text, "nos dizy"));
test("edit distance is capped and handles transpositions", () => {
  assert.equal(editDistance("abcd", "abdc", 1), 1);
  assert.equal(editDistance("abcdefgh", "zzzzzzzz", 2), 3);
});
test("negation ends at 'just' and 'but'", () => {
  const a = extractSymptoms("no fever, just a runny nose");
  assert.ok(a.present.includes("runny_nose") && a.absent.includes("high_fever"));
  const b = extractSymptoms("no cough but a sore throat");
  assert.ok(b.present.includes("sore_throat") && b.absent.includes("cough"));
});
test("'normal temperature' is not a fever", () => assert.deepEqual(extractSymptoms("what is a normal temperature").present, []));
