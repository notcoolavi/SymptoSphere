import type { Metadata } from "next";
import Link from "next/link";
import metrics from "@/data/metrics.json";

export const metadata: Metadata = {
  title: "How it works and how well",
  description: "The model behind SymptoSphere, how it was tested on simulated patients, and where it is known to fall short.",
};

const pct = (x: number) => `${(x * 100).toFixed(1)}%`;
const d = metrics.diagnosis;
const bins = d.reliability.filter((b) => b.n >= 20);

function Reliability() {
  const S = 220, P = 28, sx = (v: number) => P + v * (S - P - 8), sy = (v: number) => S - P - v * (S - P - 8);
  return (
    <svg viewBox={`0 0 ${S} ${S}`} role="img" aria-label="Reliability diagram: predicted confidence against how often the top match was correct">
      <rect x={P} y={8} width={S - P - 8} height={S - P - 8} fill="none" stroke="currentColor" strokeOpacity=".25" />
      <line x1={sx(0)} y1={sy(0)} x2={sx(1)} y2={sy(1)} stroke="currentColor" strokeOpacity=".4" strokeDasharray="4 4" />
      <polyline fill="none" stroke="var(--pop)" strokeWidth="2" points={bins.map((b) => `${sx(b.confidence)},${sy(b.accuracy)}`).join(" ")} />
      {bins.map((b) => <circle key={b.lo} cx={sx(b.confidence)} cy={sy(b.accuracy)} r="3.2" fill="var(--pop)" />)}
      <text x={S / 2} y={S - 6} textAnchor="middle" fontSize="9" fill="currentColor">Stated probability of top match</text>
      <text x="9" y={S / 2} fontSize="9" fill="currentColor" transform={`rotate(-90 9 ${S / 2})`} textAnchor="middle">Actually correct</text>
    </svg>
  );
}

export default function ModelPage() {
  const rows: [string, { top1: number; top3: number; ece?: number; logLoss?: number }][] = [
    ["SymptoSphere (current)", d.calibrated],
    ["Previous version: unmentioned symptoms count as absent", d.previousClosedWorldModel],
  ];
  return (
    <div className="model">
      <div className="wrap">
        <Link href="/" className="crumb">Back to home</Link>
        <h1>How it works, and how well.</h1>
        <p className="lede">
          SymptoSphere ranks {metrics.model.conditions} conditions from {metrics.model.symptoms} symptoms. This page shows how that ranking is built, how it was tested, and where it is weak. The tests use simulated patients, not real ones, so they show the program behaves sensibly. They do not show it is clinically safe.
        </p>

        <div className="kpis">
          <div className="kpi"><b>{pct(d.calibrated.top3)}</b><span>correct condition in the top three</span></div>
          <div className="kpi"><b>{pct(d.calibrated.top1)}</b><span>correct condition ranked first</span></div>
          <div className="kpi"><b>{d.calibrated.ece.toFixed(3)}</b><span>calibration error (0 is perfect)</span></div>
          <div className="kpi"><b>{pct(metrics.nlp.typoStressTest.rate)}</b><span>of misspelled symptom words still understood</span></div>
        </div>

        <h2>The pipeline</h2>
        <div className="pipeline">
          <div><b>1. Read</b><span>Free text is cleaned, typos are repaired, and symptoms are matched, including negations such as &ldquo;no fever&rdquo; and some Hindi words.</span></div>
          <div><b>2. Check for danger</b><span>{metrics.model.redFlagRules} red-flag rules look for combinations such as chest pain with arm pain, before any ranking.</span></div>
          <div><b>3. Rank</b><span>A naive Bayes model scores every condition using symptom likelihoods, how common the condition is, and optional age and sex.</span></div>
          <div><b>4. Explain</b><span>Each result shows which of your symptoms pushed it up, how sure the model is, and a short Wikipedia summary.</span></div>
        </div>

        <h2>Accuracy on simulated patients</h2>
        <p>{metrics.simulation.testPatients.toLocaleString()} simulated patients were generated for the test. {metrics.simulation.process}</p>
        <div className="tbl-wrap">
          <table className="tbl">
            <thead><tr><th>Model</th><th>Top 1</th><th>Top 3</th><th>Log-loss</th><th>Calibration error</th></tr></thead>
            <tbody>
              {rows.map(([n, r], i) => <tr key={n} className={i === 0 ? "hl" : undefined}><td>{n}</td><td>{pct(r.top1)}</td><td>{pct(r.top3)}</td><td>{r.logLoss?.toFixed(3)}</td><td>{r.ece?.toFixed(3)}</td></tr>)}
              <tr><td>Simple overlap rule (baseline)</td><td>{pct(d.baselines.overlapRule.top1)}</td><td>{pct(d.baselines.overlapRule.top3)}</td><td>n/a</td><td>n/a</td></tr>
              <tr><td>Random guess</td><td>{pct(d.baselines.chance.top1)}</td><td>{pct(d.baselines.chance.top3)}</td><td>n/a</td><td>n/a</td></tr>
            </tbody>
          </table>
        </div>
        <p className="para">
          An honest reading: the model ranks about as well as a simple overlap rule. What it adds is probabilities that can be trusted more (lower log-loss and calibration error), allowances for how common a condition is, age and sex, and an explanation for each result.
        </p>

        <h2>More symptoms, better answers</h2>
        <div className="tbl-wrap">
          <table className="tbl">
            <thead><tr><th>Symptoms mentioned</th><th>Patients</th><th>Top 1</th><th>Top 3</th></tr></thead>
            <tbody>
              {Object.entries(d.byReportedSymptoms).map(([k, v]) => <tr key={k}><td>{k}</td><td>{v.n.toLocaleString()}</td><td>{pct(v.top1)}</td><td>{pct(v.top3)}</td></tr>)}
            </tbody>
          </table>
        </div>
        <p className="para">With only two symptoms the correct condition is in the top three about {pct(d.byReportedSymptoms["2"].top3)} of the time. That is why the app asks follow-up questions and labels weak results as low confidence.</p>

        <h2>Can the percentages be trusted?</h2>
        <p>
          Raw naive Bayes is usually overconfident. A temperature of {metrics.model.temperature} was fitted on a separate set of simulated patients, which cut calibration error from {d.uncalibrated.ece.toFixed(3)} to {d.calibrated.ece.toFixed(3)}. The chart shows the result: points on the dashed line mean a stated 60% really is right about 60% of the time.
        </p>
        <div className="chart"><Reliability /></div>
        <div className="tbl-wrap">
          <table className="tbl">
            <thead><tr><th>Confidence label</th><th>Share of cases</th><th>Correct condition in top 3</th></tr></thead>
            <tbody>
              {Object.entries(d.confidenceTiers).map(([k, v]) => <tr key={k}><td style={{ textTransform: "capitalize" }}>{k}</td><td>{pct(v.share)}</td><td>{v.top3 == null ? "n/a" : pct(v.top3)}</td></tr>)}
            </tbody>
          </table>
        </div>

        <h2>Understanding free text</h2>
        <p>The symptom reader was scored on sentences written by hand, with the correct symptoms marked beforehand.</p>
        <div className="tbl-wrap">
          <table className="tbl">
            <thead><tr><th>Set</th><th>Sentences</th><th>Precision</th><th>Recall</th></tr></thead>
            <tbody>
              <tr><td>Development set (used while building)</td><td>{metrics.nlp.development.cases}</td><td>{pct(metrics.nlp.development.precision)}</td><td>{pct(metrics.nlp.development.recall)}</td></tr>
              <tr><td>Held-out set, first measurement</td><td>{metrics.nlp.heldOut.cases}</td><td>{pct(metrics.nlp.heldOut.firstRun.precision)}</td><td>{pct(metrics.nlp.heldOut.firstRun.recall)}</td></tr>
            </tbody>
          </table>
        </div>
        <p className="para">The held-out set exposed three gaps, which were then fixed, so it can no longer measure new performance. The sets are small, so treat these numbers as a smoke test and not a benchmark.</p>

        <h2>Known limits</h2>
        <ul className="plain">
          <li>The knowledge base was written for this project, not taken from clinical records. Symptom lists are simplified.</li>
          <li>Tests use simulated patients drawn from the same lists the model uses. Real patients are messier, so real accuracy will be lower.</li>
          <li>Answering &ldquo;no&rdquo; to a symptom does not change the ranking, because it did not improve results on simulated data.</li>
          <li>Photos are only used to list visible signs such as redness or swelling. They are never used to name a condition.</li>
          <li>Rare conditions, children&rsquo;s conditions and mental health are thinly covered. Nothing here replaces a doctor.</li>
        </ul>

        <h2>Data sources</h2>
        <ul className="plain">
          <li>Condition background text: Wikipedia, under CC BY-SA 4.0, filtered to leave out medicines and treatment.</li>
          <li>Nearby hospitals and clinics: OpenStreetMap contributors via Overpass, or Google Places when configured.</li>
          <li>Visible signs in photos: an AI vision model restricted to a fixed list of visible signs, with its output checked against that list.</li>
        </ul>
        <p className="para">The test code is in <code>scripts/evaluate.ts</code>. Run <code>npm run evaluate</code> to reproduce every number on this page.</p>
      </div>
    </div>
  );
}
