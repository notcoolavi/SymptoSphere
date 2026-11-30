"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { saveSession } from "@/lib/session";
import type { AgeGroup, Sex } from "@/lib/diseaseData";

const AGES: [AgeGroup | "", string][] = [["", "Prefer not to say"], ["child", "Under 13"], ["teen", "13 to 19"], ["adult", "20 to 64"], ["senior", "65 and over"]];
const SEXES: [Sex | "", string][] = [["", "Prefer not to say"], ["female", "Female"], ["male", "Male"]];

function Segmented<T extends string>({ label, value, options, onChange }: { label: string; value: T | ""; options: [T | "", string][]; onChange: (v: T | "") => void }) {
  return (
    <div className="field">
      <div className="label" id={`l-${label}`}>{label} <span className="opt">(optional)</span></div>
      <div className="seg" role="radiogroup" aria-labelledby={`l-${label}`}>
        {options.map(([v, l]) => (
          <button key={v || "none"} type="button" role="radio" aria-checked={value === v} onClick={() => onChange(v)}>{l}</button>
        ))}
      </div>
    </div>
  );
}

export default function StartForm() {
  const router = useRouter();
  const [age, setAge] = useState<AgeGroup | "">("");
  const [sex, setSex] = useState<Sex | "">("");
  const [agreed, setAgreed] = useState(false);

  const begin = () => {
    if (!agreed) return;
    saveSession({ accepted: true, acceptedAt: new Date().toISOString(), profile: { age: age || undefined, sex: sex || undefined } });
    router.push("/chat");
  };

  return (
    <div className="form-card">
      <h2>Set up your check</h2>
      <p className="hint">This only adjusts how likely each condition is. You can change it later.</p>

      <Segmented label="Age group" value={age} options={AGES} onChange={setAge} />
      <Segmented label="Sex" value={sex} options={SEXES} onChange={setSex} />

      <label className="agree">
        <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
        <span>
          I understand SymptoSphere is a <strong>student project for education only</strong>, not medical advice, and I accept the{" "}
          <Link href="/terms" target="_blank">Terms and conditions</Link> and{" "}
          <Link href="/disclaimer" target="_blank">Project disclaimer</Link>.
        </span>
      </label>

      <button type="button" className="btn btn-primary" disabled={!agreed} onClick={begin}>
        Begin symptom check
      </button>
      <p className="fine">In an emergency call 112 now. Do not wait for a result.</p>
    </div>
  );
}
