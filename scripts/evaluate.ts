/**
 * Offline evaluation for SymptoSphere. Run with `npm run evaluate`.
 *
 *  1. Simulates patients from the condition knowledge base with a process that is DIFFERENT from the one the
 *     classifier assumes (different symptom probabilities, forgotten symptoms, unrelated "noise" symptoms), so
 *     the score measures robustness instead of replaying the model's own assumptions.
 *  2. Fits a temperature on one simulated split (`--fit`) and reports accuracy and calibration on a second split.
 *  3. Scores the free-text symptom extractor on two hand-labelled sets and a typo stress test.
 *
 * Output: data/calibration.json (temperature) and data/metrics.json (shown on the /model page).
 * Everything is seeded, so results are reproducible.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DENIAL_WEIGHT, DISEASE_DB, KNOWN_SYMPTOMS, PosteriorOptions, MODEL_INFO, RED_FLAG_COUNT, TEMPERATURE, canon, posterior, predictDiseases } from "../lib/diseaseData";
import { LEXICON, extractSymptoms } from "../lib/nlp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const FIT_ONLY = process.argv.includes("--fit");
const PER_DISEASE = 200;
const NAMES = Object.keys(DISEASE_DB);
const ALL = [...KNOWN_SYMPTOMS];

// ── seeded random numbers ──
function rng(seed: number) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// ── patient simulator ──
interface Patient { truth: string; reported: string[]; denied: string[] }
function simulate(seed: number): Patient[] {
  const rand = rng(seed);
  const out: Patient[] = [];
  for (const name of NAMES) {
    const list = DISEASE_DB[name].symptoms;
    for (let n = 0; n < PER_DISEASE; n++) {
      for (let tries = 0; tries < 20; tries++) {
        // 1. which listed symptoms does this patient really have?
        const has: string[] = [];
        list.forEach((s, i) => { if (rand() < 0.9 - 0.5 * (i / Math.max(1, list.length - 1))) has.push(s); }); // 0.9 (most typical) down to 0.4
        // 2. real users mention only a few: 2 to 6, most often 3 or 4. Which ones they mention is random.
        const r0 = rand();
        const k = r0 < 0.2 ? 2 : r0 < 0.5 ? 3 : r0 < 0.75 ? 4 : r0 < 0.9 ? 5 : 6;
        const shuffled = has.map(s => ({ s, key: rand() })).sort((a, b) => a.key - b.key).map(x => x.s);
        const reported = shuffled.slice(0, k);
        // 3. 0 to 2 unrelated symptoms show up as noise
        const r = rand();
        const noise = r < 0.5 ? 0 : r < 0.85 ? 1 : 2;
        for (let j = 0; j < noise; j++) { const s = ALL[Math.floor(rand() * ALL.length)]; if (!reported.includes(s)) reported.push(s); }
        // 4. half the patients also answer "no" to one or two typical symptoms they really do not have
        const lacks = list.filter(s => !has.includes(s));
        const denied = rand() < 0.5 ? lacks.map(s => ({ s, key: rand() })).sort((a, b) => a.key - b.key).slice(0, 1 + Math.floor(rand() * 2)).map(x => x.s) : [];
        if (reported.length >= 2) { out.push({ truth: name, reported, denied }); break; }
      }
    }
  }
  return out;
}

// ── metrics ──
interface Scores { top1: number; top3: number; mrr: number; brier: number; logLoss: number; ece: number; bins: { lo: number; hi: number; n: number; confidence: number; accuracy: number }[] }
function score(patients: Patient[], opts: PosteriorOptions, useDenied = false): Scores {
  let t1 = 0, t3 = 0, mrr = 0, brier = 0, ll = 0;
  const B = 10, bins = Array.from({ length: B }, () => ({ n: 0, conf: 0, acc: 0 }));
  for (const p of patients) {
    const post = posterior(p.reported, undefined, { ...opts, denied: useDenied ? p.denied : [] });
    const order = post.map((x, i) => i).sort((a, b) => post[b].post - post[a].post);
    const truthIdx = NAMES.indexOf(p.truth);
    const rank = order.indexOf(truthIdx) + 1;
    if (rank === 1) t1++; if (rank <= 3) t3++; mrr += 1 / rank;
    let b = 0; post.forEach((x, i) => { const y = i === truthIdx ? 1 : 0; b += (x.post - y) ** 2; });
    brier += b;
    ll += -Math.log(Math.max(1e-12, post[truthIdx].post));
    const top = post[order[0]].post, k = Math.min(B - 1, Math.floor(top * B));
    bins[k].n++; bins[k].conf += top; bins[k].acc += rank === 1 ? 1 : 0;
  }
  const N = patients.length;
  const ece = bins.reduce((a, b) => a + (b.n ? (b.n / N) * Math.abs(b.acc / b.n - b.conf / b.n) : 0), 0);
  const r4 = (x: number) => +x.toFixed(4);
  return { top1: r4(t1 / N), top3: r4(t3 / N), mrr: r4(mrr / N), brier: r4(brier / N), logLoss: r4(ll / N), ece: r4(ece),
    bins: bins.map((b, i) => ({ lo: i / B, hi: (i + 1) / B, n: b.n, confidence: b.n ? r4(b.conf / b.n) : 0, accuracy: b.n ? r4(b.acc / b.n) : 0 })) };
}

function logLossAt(patients: Patient[], T: number, denialWeight: number): number {
  let ll = 0;
  for (const p of patients) ll += -Math.log(Math.max(1e-12, posterior(p.reported, undefined, { T, denialWeight, denied: p.denied })[NAMES.indexOf(p.truth)].post));
  return ll / patients.length;
}

// Phase 1: fit the "no" weight and the temperature on the calibration split, then stop.
if (FIT_ONLY) {
  const cal = simulate(101);
  let bestW = 0, bestWL = Infinity;
  for (const w of [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.8, 1]) { const l = logLossAt(cal, 1, w); if (l < bestWL) { bestWL = l; bestW = w; } }
  let bestT = 1, best = Infinity;
  for (let T = 1; T <= 4.0001; T += 0.1) { const l = logLossAt(cal, T, bestW); if (l < best) { best = l; bestT = +T.toFixed(1); } }
  fs.writeFileSync(path.join(root, "data", "calibration.json"), JSON.stringify({
    temperature: bestT, denialWeight: bestW,
    fittedOn: `${cal.length} simulated patients (seed 101), minimising log-loss: first the weight of "no" answers over [0, 1], then the temperature over [1, 4]`,
    note: "Written by scripts/evaluate.ts --fit. Temperature >= 1 flattens overconfident naive-Bayes probabilities.",
  }, null, 2) + "\n");
  console.log(`fitted denialWeight = ${bestW}, temperature = ${bestT}`);
  process.exit(0);
}

// Phase 2: evaluate on a fresh split.
const test = simulate(202);
const calibrated = score(test, { T: TEMPERATURE });
const uncalibrated = score(test, { T: 1 });
const closedWorld = score(test, { T: 1, closedWorld: true });          // the previous model
const withDenials = score(test, { T: TEMPERATURE }, true);              // open-world model plus "no" answers

const byReported: Record<string, { n: number; top1: number; top3: number }> = {};
for (const [label, pred] of [["2", (k: number) => k === 2], ["3", (k: number) => k === 3], ["4", (k: number) => k === 4], ["5+", (k: number) => k >= 5]] as const) {
  const subset = test.filter(p => pred(p.reported.length));
  const s = score(subset, { T: TEMPERATURE });
  byReported[label] = { n: subset.length, top1: s.top1, top3: s.top3 };
}

// Baseline: the original overlap rule, average of (matches / condition symptoms) and (matches / reported symptoms).
let j1 = 0, j3 = 0;
for (const p of test) {
  const scores = NAMES.map(n => { const L = DISEASE_DB[n].symptoms; const m = p.reported.filter(s => L.includes(s)).length; return (m / L.length + m / p.reported.length) / 2; });
  const order = scores.map((_, i) => i).sort((a, b) => scores[b] - scores[a]);
  const r = order.indexOf(NAMES.indexOf(p.truth)) + 1;
  if (r === 1) j1++; if (r <= 3) j3++;
}

// Confidence tiers shown in the app: how often is the truth in the top three, per tier?
const tiers: Record<string, { n: number; hit: number }> = { high: { n: 0, hit: 0 }, moderate: { n: 0, hit: 0 }, low: { n: 0, hit: 0 } };
for (const p of test) {
  const res = predictDiseases(p.reported);
  if (!res.length) continue;
  const t = tiers[res[0].confidence]; t.n++; if (res.some(r => r.name === p.truth)) t.hit++;
}
const confidenceTiers = Object.fromEntries(Object.entries(tiers).map(([k, v]) => [k, { share: +(v.n / test.length).toFixed(4), top3: v.n ? +(v.hit / v.n).toFixed(4) : null }]));

// ── NLP ──
function nlpScore(file: string) {
  const cases = JSON.parse(fs.readFileSync(path.join(root, "tests", "fixtures", file), "utf8")) as { text: string; present: string[]; absent: string[] }[];
  let tp = 0, fp = 0, fn = 0, atp = 0, afp = 0, afn = 0;
  for (const c of cases) {
    const r = extractSymptoms(c.text);
    const gold = new Set(c.present), pred = new Set(r.present);
    for (const g of gold) { if (pred.has(g)) tp++; else fn++; }
    for (const x of pred) if (!gold.has(x)) fp++;
    const ga = new Set(c.absent), pa = new Set(r.absent);
    for (const g of ga) { if (pa.has(g)) atp++; else afn++; }
    for (const x of pa) if (!ga.has(x)) afp++;
  }
  const P = tp / Math.max(1, tp + fp), R = tp / Math.max(1, tp + fn);
  const aP = atp / Math.max(1, atp + afp), aR = atp / Math.max(1, atp + afn);
  const r3 = (x: number) => +x.toFixed(3);
  return { cases: cases.length, precision: r3(P), recall: r3(R), f1: r3((2 * P * R) / Math.max(1e-9, P + R)), negation: { precision: r3(aP), recall: r3(aR), mentions: atp + afn } };
}

// Typo stress test: damage one word of every lexicon phrase and see if the symptom is still found.
const rand = rng(303);
let tried = 0, recovered = 0;
for (const [id, phrases] of Object.entries(LEXICON)) {
  for (const phrase of phrases) {
    if (phrase.includes("'")) continue;
    const words = phrase.split(" ");
    const wi = words.reduce((best, w, i) => (w.length > words[best].length ? i : best), 0);
    const w = words[wi];
    if (w.length < 6) continue;
    const pos = 1 + Math.floor(rand() * (w.length - 2));
    const kind = Math.floor(rand() * 3);
    const bad = kind === 0 ? w.slice(0, pos) + w.slice(pos + 1)                                  // dropped letter
      : kind === 1 ? w.slice(0, pos) + w[pos + 1] + w[pos] + w.slice(pos + 2)                    // swapped letters
      : w.slice(0, pos) + String.fromCharCode(97 + Math.floor(rand() * 26)) + w.slice(pos + 1);  // wrong letter
    if (bad === w || bad.length < 4) continue;
    tried++;
    const text = [...words.slice(0, wi), bad, ...words.slice(wi + 1)].join(" ");
    if (extractSymptoms(text).present.includes(canon(id))) recovered++;
  }
}

const metrics = {
  seed: { calibration: 101, test: 202, typos: 303 },
  model: { conditions: MODEL_INFO.diseases, symptoms: MODEL_INFO.symptoms, redFlagRules: RED_FLAG_COUNT, temperature: TEMPERATURE, denialWeight: DENIAL_WEIGHT },
  simulation: {
    patientsPerCondition: PER_DISEASE, testPatients: test.length,
    process: "Each listed symptom is experienced with probability 0.9 (most typical) down to 0.4. The patient then mentions a random 2 to 6 of them (3 or 4 most often), and 0 to 2 unrelated symptoms are added as noise. At least 2 symptoms are required.",
  },
  diagnosis: {
    calibrated: { top1: calibrated.top1, top3: calibrated.top3, mrr: calibrated.mrr, brier: calibrated.brier, logLoss: calibrated.logLoss, ece: calibrated.ece },
    uncalibrated: { top1: uncalibrated.top1, top3: uncalibrated.top3, mrr: uncalibrated.mrr, brier: uncalibrated.brier, logLoss: uncalibrated.logLoss, ece: uncalibrated.ece },
    previousClosedWorldModel: { top1: closedWorld.top1, top3: closedWorld.top3, mrr: closedWorld.mrr, brier: closedWorld.brier, logLoss: closedWorld.logLoss, ece: closedWorld.ece },
    withDeniedSymptoms: { top1: withDenials.top1, top3: withDenials.top3, mrr: withDenials.mrr, brier: withDenials.brier, logLoss: withDenials.logLoss, ece: withDenials.ece },
    byReportedSymptoms: byReported,
    baselines: { chance: { top1: +(1 / NAMES.length).toFixed(4), top3: +(3 / NAMES.length).toFixed(4) }, overlapRule: { top1: +(j1 / test.length).toFixed(4), top3: +(j3 / test.length).toFixed(4) } },
    confidenceTiers,
    reliability: calibrated.bins,
  },
  nlp: {
    development: nlpScore("nlp-cases.json"),
    heldOut: { ...nlpScore("nlp-heldout.json"), firstRun: { precision: 0.982, recall: 0.982, note: "Measured before three gaps it exposed were fixed. It is now a regression set, so treat the current numbers as optimistic." } },
    typoStressTest: { phrases: tried, recovered, rate: +(recovered / Math.max(1, tried)).toFixed(3) },
  },
};
fs.writeFileSync(path.join(root, "data", "metrics.json"), JSON.stringify(metrics, null, 2) + "\n");
console.log(JSON.stringify({ T: TEMPERATURE, calibrated: metrics.diagnosis.calibrated, uncalibrated: metrics.diagnosis.uncalibrated, closedWorld: metrics.diagnosis.previousClosedWorldModel, withDenials: metrics.diagnosis.withDeniedSymptoms, byReported, baselines: metrics.diagnosis.baselines, confidenceTiers, nlp: metrics.nlp }, null, 1));
