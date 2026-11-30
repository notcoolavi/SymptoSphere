"use client";
import { prettySymptom } from "@/lib/diseaseData";

interface Props {
  symptoms: string[];
  selected: Set<string>;
  onToggle: (sym: string) => void;
  onPredict: () => void;
  onAddMore: () => void;
  totalSelected: number;
}

export default function SymptomChips({ symptoms, selected, onToggle, onPredict, onAddMore, totalSelected }: Props) {
  return (
    <div className="picker">
      <div className="picker-title">Tap everything that applies</div>
      <div className="chips">
        {symptoms.map((sym) => {
          const on = selected.has(sym);
          return (
            <button key={sym} type="button" className="chip" aria-pressed={on} onClick={() => onToggle(sym)}>
              {on && (
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M2.5 6.2l2.4 2.4 4.6-5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
              )}
              {prettySymptom(sym)}
            </button>
          );
        })}
      </div>
      <div className="picker-actions">
        <span className="count">{totalSelected === 0 ? "Nothing selected yet" : `${totalSelected} selected`}</span>
        <button type="button" className="btn btn-ghost btn-sm" onClick={onAddMore}>Add more in words</button>
        <button type="button" className="btn btn-primary btn-sm" disabled={totalSelected === 0} onClick={onPredict}>See possible matches</button>
      </div>
    </div>
  );
}
