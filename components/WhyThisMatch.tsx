import { prettySymptom } from "@/lib/diseaseData";

interface Props { contributions: { symptom: string; weight: number }[]; photoSigns?: string[] }

/** Shows how much each of the person's symptoms pushed this condition up, compared with a typical condition. */
export default function WhyThisMatch({ contributions, photoSigns = [] }: Props) {
  const rows = contributions.filter((c) => c.weight > 0).slice(0, 5);
  if (!rows.length) return null;
  const max = Math.max(...rows.map((r) => r.weight));
  return (
    <div className="why">
      <div className="block-label">Why this match</div>
      <ul aria-label="Symptoms that most supported this match">
        {rows.map((r) => (
          <li key={r.symptom}>
            <span>{photoSigns.includes(r.symptom) ? "Photo: " : ""}{prettySymptom(r.symptom)}</span>
            <span className="bar" aria-hidden="true"><i style={{ width: `${Math.max(8, Math.round((r.weight / max) * 100))}%` }} /></span>
          </li>
        ))}
      </ul>
      <p className="muted">Longer bars mean the symptom is more typical of this condition than of conditions in general.</p>
    </div>
  );
}
