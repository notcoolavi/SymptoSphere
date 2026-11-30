/**
 * Background information for each condition, fetched from Wikipedia's public REST API (text is CC BY-SA 4.0).
 * Only sentences that pass the app's "no medicine" filter are kept, so this panel follows the same rule as the
 * home-care tips: it explains what a condition is, and leaves treatment to a clinician.
 */
import { isHomeOnly } from "./remedies";

export const WIKI_TITLES: Record<string, string> = {
  "Chickenpox": "Chickenpox", "Eczema": "Atopic dermatitis", "Psoriasis": "Psoriasis", "Allergic Reaction": "Allergy",
  "Ringworm (Tinea)": "Ringworm", "Urticaria (Hives)": "Hives", "Contact Dermatitis": "Contact dermatitis", "Jaundice": "Jaundice",
  "Acne": "Acne", "Cellulitis": "Cellulitis", "Common Cold": "Common cold", "Influenza": "Influenza", "COVID-19": "COVID-19",
  "Pneumonia": "Pneumonia", "Asthma": "Asthma", "Bronchitis": "Bronchitis", "Tuberculosis (TB)": "Tuberculosis", "Sinusitis": "Sinusitis",
  "Whooping Cough (Pertussis)": "Whooping cough", "Dengue Fever": "Dengue fever", "Malaria": "Malaria", "Typhoid": "Typhoid fever",
  "Chikungunya": "Chikungunya", "Zika Virus": "Zika fever", "Leptospirosis": "Leptospirosis", "Hepatitis A": "Hepatitis A",
  "Hepatitis B": "Hepatitis B", "Hepatitis C": "Hepatitis C", "Cholera": "Cholera", "Typhus": "Typhus", "Gastroenteritis": "Gastroenteritis",
  "Irritable Bowel Syndrome (IBS)": "Irritable bowel syndrome", "Peptic Ulcer": "Peptic ulcer disease", "Appendicitis": "Appendicitis",
  "Celiac Disease": "Coeliac disease", "Acid Reflux (GERD)": "Gastroesophageal reflux disease", "Crohn's Disease": "Crohn's disease",
  "Hypertension": "Hypertension", "Heart Attack (MI)": "Myocardial infarction", "Angina": "Angina", "Heart Failure": "Heart failure",
  "Arrhythmia": "Cardiac arrhythmia", "Migraine": "Migraine", "Meningitis": "Meningitis", "Epilepsy": "Epilepsy", "Stroke": "Stroke",
  "Parkinson's Disease": "Parkinson's disease", "Alzheimer's Disease": "Alzheimer's disease", "Multiple Sclerosis": "Multiple sclerosis",
  "Diabetes (Type 1)": "Type 1 diabetes", "Diabetes (Type 2)": "Type 2 diabetes", "Hypothyroidism": "Hypothyroidism",
  "Hyperthyroidism": "Hyperthyroidism", "Anemia": "Anemia", "Gout": "Gout", "Obesity": "Obesity",
  "Arthritis (Rheumatoid)": "Rheumatoid arthritis", "Arthritis (Osteoarthritis)": "Osteoarthritis", "Fibromyalgia": "Fibromyalgia",
  "Osteoporosis": "Osteoporosis", "Sciatica": "Sciatica", "Urinary Tract Infection (UTI)": "Urinary tract infection",
  "Kidney Stones": "Kidney stone disease", "Kidney Disease (CKD)": "Chronic kidney disease", "Depression": "Major depressive disorder",
  "Anxiety Disorder": "Anxiety disorder", "Insomnia": "Insomnia", "Conjunctivitis (Pink Eye)": "Conjunctivitis", "Dry Eye Syndrome": "Dry eye syndrome",
  "Glaucoma": "Glaucoma", "Cataracts": "Cataract", "Otitis Media (Ear Infection)": "Otitis media", "Tinnitus": "Tinnitus",
  "Strep Throat": "Streptococcal pharyngitis", "Tonsillitis": "Tonsillitis", "Polycystic Ovary Syndrome (PCOS)": "Polycystic ovary syndrome",
  "Endometriosis": "Endometriosis", "Lupus (SLE)": "Systemic lupus erythematosus", "HIV/AIDS": "HIV/AIDS", "Lung Cancer": "Lung cancer",
  "Breast Cancer": "Breast cancer", "Colorectal Cancer": "Colorectal cancer",
};

export interface ConditionInfo { title: string; summary: string | null; url: string; source: "Wikipedia"; license: "CC BY-SA 4.0" }

const MAX_CHARS = 420;

/** Keeps the first sentences that describe the condition and mention no medicine, dose or treatment. */
export function cleanSummary(extract: unknown): string | null {
  if (typeof extract !== "string") return null;
  const text = extract
    .replace(/\([^()]*\)/g, "")      // pronunciations, abbreviations, dates
    .replace(/\[\d+\]/g, "")          // citation markers
    .replace(/\s+/g, " ")
    .replace(/\s+([,.;])/g, "$1")
    .trim();
  const sentences = text.split(/(?<=[.!?])\s+(?=[A-Z0-9])/).filter(s => s.length > 20);
  const kept: string[] = [];
  let len = 0;
  for (const s of sentences) {
    if (!isHomeOnly(s)) continue;
    if (len + s.length > MAX_CHARS && kept.length) break;
    kept.push(s); len += s.length;
    if (kept.length === 2) break;
  }
  const out = kept.join(" ");
  return out.length >= 40 ? (out.length > MAX_CHARS + 80 ? out.slice(0, MAX_CHARS).replace(/\s+\S*$/, "") + "…" : out) : null;
}

/** Turns a Wikipedia REST summary payload into our shape. Returns null for missing pages and disambiguation pages. */
export function parseWikiSummary(json: unknown): ConditionInfo | null {
  const j = json as { type?: string; title?: string; extract?: string; content_urls?: { desktop?: { page?: string } } } | null;
  if (!j || typeof j.title !== "string" || j.type === "disambiguation") return null;
  const url = j.content_urls?.desktop?.page;
  if (typeof url !== "string" || !url.startsWith("https://en.wikipedia.org/")) return null;
  return { title: j.title, summary: cleanSummary(j.extract), url, source: "Wikipedia", license: "CC BY-SA 4.0" };
}

export async function fetchConditionInfo(name: string): Promise<ConditionInfo | null> {
  const title = WIKI_TITLES[name];
  if (!title) return null;
  const res = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title.replace(/ /g, "_"))}?redirect=true`, {
    headers: { "User-Agent": "SymptoSphere/1.0 (student project; educational use)", Accept: "application/json" },
    signal: AbortSignal.timeout(6000),
    next: { revalidate: 60 * 60 * 24 },
  });
  if (!res.ok) return null;
  return parseWikiSummary(await res.json());
}
