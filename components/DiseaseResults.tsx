"use client";
import { useState } from "react";
import NearbyCare from "./NearbyCare";
import ConditionInfo from "./ConditionInfo";
import WhyThisMatch from "./WhyThisMatch";
import { PredictionResult, detectEmergencies, prettySymptom } from "@/lib/diseaseData";

interface Props {
  results: PredictionResult[];
  selected?: string[];
  photoSigns?: string[];
}

export default function DiseaseResults({ results, selected = [], photoSigns = [] }: Props) {
  const top = results[0];
  const rest = results.slice(1);
  const emergencies = detectEmergencies(selected);
  const [copied, setCopied] = useState(false);

  const copySummary = async () => {
    const text = [
      "SymptoSphere summary (student project, educational only, not medical advice)",
      "Symptoms: " + selected.map(prettySymptom).join(", "),
      ...results.map((r, i) => `${i + 1}. ${r.name} (${r.score}%, ${r.confidence} confidence)`),
      "Please consult a qualified healthcare professional.",
    ].join("\n");
    try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* clipboard unavailable */ }
  };

  const lead = !top ? "" : top.confidence === "high" ? "Your symptoms most closely match" : top.confidence === "moderate" ? "Your symptoms may fit" : "Not enough to be sure. The closest match is";

  return (
    <div className="report">
      {emergencies.map((e) => (
        <div key={e.title} role="alert" className="alert">
          <b>Urgent: {e.title}</b>
          <p>{e.message}</p>
        </div>
      ))}

      {top && (
        <div className="lead">
          <div className="kicker">
            <span>Closest match</span>
            <span>{top.score}% &middot; {top.confidence} confidence</span>
          </div>
          <h3>{lead} {top.name}.</h3>
          <p>{top.data.description}</p>
          <div className="meter" role="img" aria-label={`${top.score} percent`}><i style={{ width: `${Math.min(100, top.score)}%` }} /></div>

          {top.confidence !== "high" && top.missingKeySymptoms.length > 0 && (
            <p style={{ marginTop: 14 }}>To narrow this down, check whether you also have: {top.missingKeySymptoms.map(prettySymptom).join(", ")}.</p>
          )}

          {top.matchedSymptoms.length > 0 && (<>
            <div className="block-label">Symptoms that matched</div>
            <div className="pills">
              {top.matchedSymptoms.map((m) => (
                <span key={m} className={`pill-tag ${photoSigns.includes(m) ? "photo" : "match"}`}>{photoSigns.includes(m) ? "Photo: " : ""}{prettySymptom(m)}</span>
              ))}
            </div>
          </>)}

          <WhyThisMatch contributions={top.contributions} photoSigns={photoSigns} />

          <div className="block-label">Home care tips (not medicine)</div>
          <div className="pills">
            {top.data.remedies.map((r) => <span key={r} className="pill-tag care">{r}</span>)}
          </div>
          <ConditionInfo name={top.name} />
        </div>
      )}

      {rest.length > 0 && (
        <div className="others">
          {rest.map((res, i) => (
            <div key={res.name} className="other">
              <div className="other-head">
                <span className="rank">{i + 2}</span>
                <h4>{res.name}</h4>
                <span className="pct">{res.score}%</span>
              </div>
              <div className="meter"><i style={{ width: `${Math.min(100, res.score)}%`, background: "var(--soft)" }} /></div>
              <p>{res.data.description}</p>
              <div className="block-label" style={{ marginTop: 14 }}>Home care tips</div>
              <div className="pills">
                {res.data.remedies.map((r) => <span key={r} className="pill-tag">{r}</span>)}
              </div>
              <ConditionInfo name={res.name} />
            </div>
          ))}
        </div>
      )}

      <div className="report-actions no-print">
        <button type="button" className="btn btn-ghost btn-sm" onClick={copySummary}>{copied ? "Copied" : "Copy summary for a doctor"}</button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => window.print()}>Print or save as PDF</button>
      </div>

      {photoSigns.length > 0 && (
        <p className="photo-note">Includes signs noticed from your photo. A photo shows only what is visible and cannot confirm a condition. A doctor should look at it in person.</p>
      )}

      <div className="no-print"><NearbyCare urgent={emergencies.length > 0} /></div>

      <div className="fineprint">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 9v4m0 4h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" /></svg>
        <span>This is a student project and an automated estimate, not a medical diagnosis. It can be wrong. Always consult a qualified healthcare professional.</span>
      </div>
    </div>
  );
}
