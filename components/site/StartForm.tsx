"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { saveSession } from "@/lib/session";
import type { AgeGroup, Sex } from "@/lib/diseaseData";
import { start } from "@/content/site";

const f = start.form;

const AGES = f.ages as [AgeGroup | "", string][];
const SEXES = f.sexes as [Sex | "", string][];

function Segmented<T extends string>({ label, value, options, onChange }: { label: string; value: T | ""; options: [T | "", string][]; onChange: (v: T | "") => void }) {
  return (
    <div className="field">
      <div className="label" id={`l-${label}`}>{label} <span className="opt">{f.optional}</span></div>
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
      <h2>{f.title}</h2>
      <p className="hint">{f.hint}</p>

      <Segmented label={f.ageLabel} value={age} options={AGES} onChange={setAge} />
      <Segmented label={f.sexLabel} value={sex} options={SEXES} onChange={setSex} />

      <label className="agree">
        <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
        <span>
          {f.agreePrefix} <strong>{f.agreeBold}</strong>{f.agreeSuffix}{" "}
          <Link href="/terms" target="_blank">{f.termsLink}</Link> {f.and}{" "}
          <Link href="/disclaimer" target="_blank">{f.disclaimerLink}</Link>.
        </span>
      </label>

      <button type="button" className="btn btn-primary" disabled={!agreed} onClick={begin}>
        {f.button}
      </button>
      <p className="fine">{f.fine}</p>
    </div>
  );
}
