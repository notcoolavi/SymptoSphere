import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

test("update-db canonicalises symptom names, maps diseases, and writes a held-out score", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ss-"));
  const csv = path.join(dir, "d.csv"), out = path.join(dir, "learned.json");
  const rows = ["Disease,Symptom_1,Symptom_2,Symptom_3"];
  for (let i = 0; i < 150; i++) { rows.push("Flu-ish,skin_rash,fever,headache"); rows.push("Gut thing,vomiting,diarrhoea,stomach pain"); }
  fs.writeFileSync(csv, rows.join("\n"));
  const r = spawnSync(process.execPath, ["scripts/update-db.mjs", csv], { env: { ...process.env, LEARNED_OUT: out }, encoding: "utf8" });
  assert.equal(r.status, 0, r.stderr + r.stdout);
  const j = JSON.parse(fs.readFileSync(out, "utf8"));
  assert.ok(j.diseases["Flu-ish"].symptoms.rash > 0 && !("skin_rash" in j.diseases["Flu-ish"].symptoms));
  assert.ok(j.diseases["Flu-ish"].symptoms.high_fever > 0);
  assert.ok(j.heldOut.top1 > 0.9);
});
