/**
 * Lightweight, fully offline symptom extractor.
 * Turns free text ("my head is killing me and I keep throwing up, no fever")
 * into canonical symptom ids, with negation handling.
 */
import { canon } from "./diseaseData";

// symptom id -> phrases (lowercase). Longer/more specific phrases win via ordering below.
export const LEXICON: Record<string, string[]> = {
  high_fever: ["bukhar","bukhaar","fever","high temperature","high temp","my temperature","a temperature","got a temperature","feverish","burning up","running a temperature"],
  low_grade_fever: ["low grade fever","mild fever","slight fever","low-grade fever"],
  chills: ["thand lagna","chills","chilly","shivering","shivers","shaking with cold"],
  sweating: ["pasina","sweating","sweaty","perspiring","sweats"],
  night_sweats: ["night sweats","sweating at night","sweat at night","wake up drenched"],
  fatigue: ["fatigue","tired","tiredness","exhausted","exhaustion","no energy","low energy","lethargic","drained","worn out"],
  weakness: ["kamzori","kamjori","weakness","feel weak","feeling weak","weak"],
  body_ache: ["badan dard","badan mein dard","body ache","body aches","body pain","aching all over","achy","aches all over","whole body hurts"],
  muscle_pain: ["muscle pain","muscle ache","muscle aches","sore muscles","myalgia"],
  muscle_weakness: ["muscle weakness","weak muscles"],
  muscle_cramps: ["muscle cramps","cramping muscles","leg cramps"],
  headache: ["sir dard","sar dard","sardard","sir mein dard","headache","head ache","head hurts","head pain","head is pounding","pounding head"],
  severe_headache: ["severe headache","terrible headache","worst headache","splitting headache","killer headache","excruciating headache"],
  throbbing_headache: ["throbbing headache","throbbing head","migraine","pulsating headache"],
  dizziness: ["chakkar aana","chakkar","dizzy","dizziness","lightheaded","light headed","light-headed","woozy","vertigo","room spinning","head spinning"],
  fainting: ["fainting","fainted","passed out","pass out","blacked out","blackout"],
  loss_of_balance: ["loss of balance","unsteady","off balance","cant balance","can't balance","losing balance"],
  confusion: ["confused","confusion","disoriented","disorientation","cant think straight","can't think straight"],
  memory_loss: ["memory loss","forgetful","forgetting things","cant remember","can't remember","memory problems"],
  brain_fog: ["brain fog","foggy","cant concentrate","can't concentrate","trouble concentrating","difficulty concentrating","poor concentration","cant focus","can't focus"],
  seizures: ["seizure","seizures","convulsion","convulsions","having fits","had a fit","epileptic fit"],
  tremors: ["tremor","tremors","shaking hands","hands shaking","hands are shaking","my hands shake","trembling"],
  numbness: ["numbness","numb","loss of feeling"],
  tingling: ["tingling","pins and needles","prickling"],
  difficulty_speaking: ["trouble speaking","difficulty speaking","slurred speech","cant speak properly","can't speak properly"],
  facial_drooping: ["face drooping","facial drooping","drooping face","face is drooping"],
  nausea: ["ji michlana","jee michlana","nausea","nauseous","feel sick","feeling sick","queasy","sick to my stomach"],
  vomiting: ["ulti","vomiting","vomit","vomited","throwing up","threw up","puking","puke"],
  diarrhea: ["dast","patli potty","diarrhea","diarrhoea","loose motion","loose motions","loose stool","loose stools","watery stool","runny stomach"],
  severe_diarrhea: ["severe diarrhea","severe diarrhoea","violent diarrhea"],
  constipation: ["constipation","constipated","cant poop","can't poop","hard stool","hard stools"],
  abdominal_pain: ["pet dard","pet mein dard","pet me dard","stomach pain","stomach ache","stomachache","belly pain","abdominal pain","tummy pain","tummy ache","stomach hurts","belly hurts"],
  stomach_cramps: ["stomach cramps","cramps in stomach","stomach cramp","abdominal cramps"],
  severe_abdominal_pain: ["severe stomach pain","severe abdominal pain","unbearable stomach pain","sharp stomach pain"],
  bloating: ["bloating","bloated","swollen belly","gassy and full"],
  excessive_gas: ["gas","gassy","flatulence","farting a lot"],
  heartburn: ["heartburn","acid reflux","burning chest after eating","acidity"],
  indigestion: ["indigestion","upset stomach","dyspepsia"],
  burping: ["burping","belching"],
  loss_of_appetite: ["bhookh nahi","bhook nahi lagti","loss of appetite","no appetite","not hungry","dont feel like eating","don't feel like eating","lost my appetite"],
  weight_loss: ["weight loss","losing weight","lost weight","unexplained weight loss"],
  weight_gain: ["weight gain","gaining weight","gained weight","putting on weight"],
  blood_in_stool: ["blood in stool","blood in poop","bloody stool","bloody stools","blood when i poop","black stool","tarry stool"],
  dark_urine: ["dark urine","dark pee","tea colored urine","tea-colored urine"],
  cough: ["khansi","khaansi","cough","coughing"],
  dry_cough: ["dry cough","tickly cough","hacking cough"],
  wet_cough: ["wet cough","productive cough","phlegm","chesty cough"],
  chronic_cough: ["chronic cough","cough for weeks","persistent cough","long lasting cough","cough that wont go away"],
  blood_in_sputum: ["coughing blood","coughing up blood","blood in sputum","blood in phlegm","spitting blood"],
  sore_throat: ["gale mein dard","gale me dard","gala kharab","sore throat","throat pain","throat hurts","scratchy throat","throat is sore","painful throat"],
  difficulty_swallowing: ["difficulty swallowing","trouble swallowing","painful swallowing","hurts to swallow","cant swallow","can't swallow"],
  hoarseness: ["hoarse","hoarseness","lost my voice","raspy voice"],
  runny_nose: ["zukam","zukaam","runny nose","running nose","nose running","dripping nose"],
  nasal_congestion: ["blocked nose","stuffy nose","nasal congestion","congested","nose is blocked","stuffed up","stuffed nose"],
  sneezing: ["sneezing","sneeze","sneezes"],
  post_nasal_drip: ["post nasal drip","postnasal drip","mucus down my throat"],
  shortness_of_breath: ["saans phoolna","saans lene mein takleef","shortness of breath","short of breath","breathless","breathlessness","difficulty breathing","trouble breathing","cant breathe","can't breathe","hard to breathe","out of breath","breathing difficulty"],
  wheezing: ["wheezing","wheeze","whistling breath","whistling sound when breathing"],
  rapid_breathing: ["rapid breathing","fast breathing","breathing fast"],
  chest_pain: ["seene mein dard","seene me dard","chhati mein dard","chest pain","pain in chest","pain in my chest","chest hurts","chest ache"],
  chest_tightness: ["chest tightness","tight chest","tightness in chest","chest feels tight","pressure in chest","chest pressure"],
  palpitations: ["palpitations","heart pounding","heart racing","racing heart","fluttering heart","heart fluttering"],
  rapid_heartbeat: ["rapid heartbeat","fast heartbeat","fast heart rate","heart beating fast"],
  irregular_heartbeat: ["irregular heartbeat","skipped beats","skipping beats","irregular heart"],
  left_arm_pain: ["left arm pain","pain in left arm","pain in my left arm","left arm hurts"],
  jaw_pain: ["jaw pain","jaw hurts","pain in jaw"],
  bluish_lips: ["blue lips","bluish lips","lips turning blue"],
  rash: ["rash","skin rash","red spots","spots on skin","skin eruptions"],
  itching: ["khujli","khujlee","itching","itchy","itch","scratching a lot"],
  hives: ["hives","welts","urticaria"],
  blisters: ["blisters","blister","fluid filled bumps"],
  redness: ["redness","red skin","skin is red","red patches"],
  dry_skin: ["dry skin","flaky skin","skin is dry"],
  scaly_skin: ["scaly skin","scales on skin","scaly patches","scaly"],
  skin_peeling: ["peeling skin","skin peeling","skin is peeling"],
  swelling: ["swelling","swollen","puffiness","puffy"],
  acne: ["acne","pimples","zits","breakouts"],
  pustules: ["pustules","pus filled","pus-filled"],
  open_sores: ["open sores","sores that wont heal","sore that won't heal","ulcers on skin"],
  burning_skin: ["burning skin","skin burning","burning sensation on skin"],
  yellowing_of_skin: ["yellow skin","yellowing of skin","skin turning yellow","yellowish skin"],
  jaundice: ["jaundice","yellow eyes","eyes turning yellow","yellowing of eyes"],
  pale_skin: ["pale skin","looking pale","looks pale","skin looks pale","skin is pale","pallor","pale face"],
  hair_loss: ["hair loss","losing hair","hair falling","hair fall","balding","thinning hair"],
  joint_pain: ["jodon mein dard","jodo mein dard","ghutno mein dard","joint pain","joints hurt","aching joints","painful joints","joints ache","pain in joints"],
  joint_swelling: ["joint swelling","swollen joints","swollen knee","swollen ankle","swollen wrist"],
  stiffness: ["stiffness","stiff joints","morning stiffness","feel stiff","stiff"],
  back_pain: ["kamar dard","kamar mein dard","back pain","backache","back hurts","pain in back","pain in my back"],
  lower_back_pain: ["lower back pain","pain in lower back","low back pain"],
  neck_stiffness: ["stiff neck","neck stiffness","neck is stiff","cant bend neck","can't touch chin to chest"],
  bone_pain: ["bone pain","bones hurt","bones ache"],
  leg_pain: ["leg pain","legs hurt","pain in leg","pain in my leg"],
  shooting_pain: ["shooting pain","electric shock pain","pain shooting down leg"],
  limited_mobility: ["limited mobility","hard to move","difficulty moving","cant move properly","can't move properly"],
  frequent_urination: ["frequent urination","peeing a lot","urinating often","urinate frequently","keep peeing","going to the toilet a lot","pee frequently"],
  painful_urination: ["painful urination","burning urination","burning when i pee","burning when peeing","hurts to pee","pain when urinating","burning urine","stinging when peeing"],
  blood_in_urine: ["blood in urine","blood in my urine","bloody urine","blood in pee","red urine","pink urine"],
  cloudy_urine: ["cloudy urine","cloudy pee"],
  strong_odor_urine: ["smelly urine","strong smelling urine","strong urine odor","urine smells"],
  urgency_to_urinate: ["urgency to urinate","sudden urge to pee","urgent need to pee","cant hold urine","can't hold urine"],
  pelvic_pain: ["pelvic pain","lower abdominal pain","pain in pelvis","pain below belly button"],
  irregular_periods: ["irregular periods","irregular period","missed periods","missed period","periods are irregular"],
  severe_menstrual_cramps: ["severe period cramps","painful periods","bad period cramps","menstrual cramps"],
  excessive_thirst: ["excessive thirst","very thirsty","always thirsty","constant thirst","thirsty all the time"],
  hunger: ["always hungry","extreme hunger","constant hunger"],
  depression: ["depressed","depression","feeling down","feel hopeless","sad all the time","persistently sad","low mood"],
  hopelessness: ["hopeless","hopelessness","no point in living","feel worthless"],
  anxiety: ["anxiety","anxious","worried all the time","nervous all the time","feeling on edge"],
  panic_attacks: ["panic attack","panic attacks","panicking"],
  mood_swings: ["mood swings","moody"],
  irritability: ["irritable","irritability","short tempered","short-tempered"],
  sleep_disturbances: ["cant sleep","can't sleep","trouble sleeping","insomnia","sleeping badly","waking up at night","sleepless","difficulty sleeping","poor sleep"],
  social_withdrawal: ["withdrawn","avoiding people","social withdrawal","isolating myself"],
  loss_of_interest: ["loss of interest","no interest","nothing interests me","lost interest"],
  red_eyes: ["red eyes","eyes are red","bloodshot eyes","pink eye"],
  itchy_eyes: ["itchy eyes","eyes itch","eyes are itchy"],
  watery_eyes: ["watery eyes","eyes watering","teary eyes","tearing"],
  eye_pain: ["eye pain","eyes hurt","pain in eye","pain in my eye"],
  blurred_vision: ["blurred vision","blurry vision","vision is blurry","cant see clearly","can't see clearly"],
  double_vision: ["double vision","seeing double"],
  sensitivity_to_light: ["sensitive to light","light sensitivity","photophobia","light hurts my eyes","bright lights hurt"],
  sensitivity_to_sound: ["sensitive to sound","sound sensitivity","noise sensitivity","noises bother me"],
  dry_eyes: ["dry eyes","eyes feel dry"],
  discharge_from_eyes: ["eye discharge","discharge from eyes","sticky eyes","pus in eye","crusty eyes"],
  swollen_eyelids: ["swollen eyelids","puffy eyelids","eyelid swelling"],
  floaters: ["floaters","spots in vision","floating spots"],
  ear_pain: ["ear pain","earache","ear ache","ear hurts","pain in ear","pain in my ear"],
  hearing_loss: ["hearing loss","cant hear well","can't hear well","muffled hearing","hard of hearing","losing hearing"],
  ringing_in_ears: ["ringing in ears","ringing in my ears","tinnitus","buzzing in ears","ears ringing"],
  discharge_from_ear: ["ear discharge","discharge from ear","fluid from ear","pus from ear"],
  fullness_in_ear: ["blocked ear","ear feels full","fullness in ear","clogged ear"],
  swollen_tonsils: ["swollen tonsils","tonsils swollen","enlarged tonsils"],
  white_patches_on_throat: ["white patches","white spots in throat","white patches on throat","white spots on tonsils"],
  swollen_lymph_nodes: ["swollen glands","swollen lymph nodes","swollen neck glands","lumps in neck","swollen nodes"],
  bad_breath: ["bad breath","halitosis"],
  loss_of_smell: ["loss of smell","cant smell","can't smell","no sense of smell","lost my smell","reduced sense of smell","weak sense of smell","lost my sense of smell","lost sense of smell"],
  loss_of_taste: ["loss of taste","cant taste","can't taste","lost my taste","no sense of taste","lost my sense of taste","lost sense of taste"],
  nosebleed: ["nosebleed","nose bleed","bleeding nose","nose bleeds"],
  mouth_sores: ["mouth sores","mouth ulcers","ulcers in mouth","canker sores"],
  breast_lump: ["breast lump","lump in breast","lump in my breast"],
  breast_pain: ["breast pain","breast tenderness"],
  nipple_discharge: ["nipple discharge"],
  frequent_infections: ["frequent infections","keep getting infections","always getting sick"],
  dehydration: ["dehydrated","dehydration","dry mouth and thirsty"],
  cold_hands_feet: ["cold hands and feet","cold hands","cold feet"],
  cold_intolerance: ["cant tolerate cold","can't tolerate cold","always cold","feel cold all the time"],
  heat_intolerance: ["cant tolerate heat","can't tolerate heat","always hot","intolerant to heat"],
  excessive_sweating: ["excessive sweating","sweating a lot","sweating too much"],
  high_blood_pressure: ["high blood pressure","hypertension","bp is high","raised blood pressure"],
  visual_disturbances: ["visual disturbances","seeing flashes","flashing lights","zigzag lines"],
  aura: ["aura","seeing auras"],
  difficulty_conceiving: ["trouble conceiving","difficulty conceiving","cant get pregnant","can't get pregnant","infertility"],
  fracture_after_minor_fall: ["broke a bone from a small fall","fracture after minor fall"],
  loss_of_consciousness: ["lost consciousness","loss of consciousness","unconscious"],
  mucus_in_stool: ["mucus in stool","mucus in poop"],
  tenderness: ["tenderness","tender to touch"],
  sensitivity_to_touch: ["sensitive to touch","painful to touch"],
  skin_darkening: ["skin darkening","dark patches","darkened skin"],
  slow_healing: ["slow healing","wounds heal slowly","cuts take long to heal"],
  facial_pain: ["facial pain","pain in face","face hurts","pressure in face"],
  stooped_posture: ["stooped posture","hunched posture"],
  loss_of_height: ["losing height","loss of height","getting shorter"],
  noisy_breathing: ["noisy breathing","loud breathing"],
  whooping_sound: ["whooping sound","whoop when coughing"],
  oily_skin: ["oily skin","greasy skin"],
  mucus_production: ["excess mucus","lots of mucus","too much mucus"],
  severe_cough: ["severe cough","terrible cough","violent cough","coughing fits","coughing fit","bad cough"],
  cold_sweat: ["cold sweat","cold sweats","clammy"],
  reduced_urine: ["peeing less","urinating less","less urine","not peeing much","reduced urine"],
  staring_spell: ["staring spell","staring spells","blank stare","zoning out"],
  arm_weakness: ["arm weakness","weak arm","arm feels weak","arm is weak"],
  personality_changes: ["personality change","personality changes","not acting like myself","behaviour change","behavior change"],
  bladder_problems: ["bladder problems","bladder trouble","leaking urine","bladder control"],
  fruity_breath: ["fruity breath","breath smells fruity","fruity smelling breath"],
  slow_heart_rate: ["slow heart rate","slow heartbeat","slow pulse"],
  puffy_face: ["puffy face","swollen face","face is puffy","face is swollen"],
  frequent_bowel_movements: ["frequent bowel movements","pooping a lot","frequent stools"],
  brittle_nails: ["brittle nails","nails breaking","nails are brittle","weak nails"],
  redness_around_joints: ["red joints","redness around joints","red swollen joints"],
  muscle_tension: ["muscle tension","tight muscles","tense muscles"],
  halos_around_lights: ["halos around lights","halos around light","rings around lights"],
  reduced_peripheral_vision: ["tunnel vision","loss of side vision","reduced peripheral vision","losing side vision"],
  difficulty_seeing_at_night: ["night blindness","cant see at night","can't see at night","trouble seeing at night","difficulty seeing at night"],
  faded_colors: ["faded colors","faded colours","colors look dull","colours look dull","colors look faded"],
  excessive_hair_growth: ["excess hair growth","excessive hair growth","unwanted facial hair","too much body hair"],
};

const NEGATORS = ["no","not","without","never","denies","denied","none","dont","don't","didnt","didn't","havent","haven't","hasnt","hasn't","cant","can't","isnt","isn't","free of","absence of","negative for"];

const NEGATOR_RE = new RegExp(`(?:^| )(?:${NEGATORS.map(n => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})(?= |$)`, "g");
const BREAKER_RE = /(?:^| )(?:but|however|although|though|just|only|except|yet|also|still|with)(?: |$)/;

const norm = (t: string) =>
  t.toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z0-9'\- ]+/g, " ").replace(/\s+/g, " ").trim();

// Build flat phrase list, longest phrases first so "severe headache" beats "headache".
const PHRASES: { phrase: string; id: string; re: RegExp }[] = Object.entries(LEXICON)
  .flatMap(([id, phrases]) => phrases.map(p => ({ phrase: norm(p), id })))
  .sort((a, b) => b.phrase.length - a.phrase.length)
  .map(x => ({ ...x, re: new RegExp(`(?:^| )${x.phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?:s|es)?(?= |$)`, "g") }));

// ── Typo tolerance ──────────────────────────────────────────────────────────
// Free text from a phone is full of slips ("headake", "diarhea", "nausia"). Before matching, words that are
// not known English or symptom words are snapped to the one symptom word that is a single edit away.
// Guard rails: words under 5 letters are never changed, the first letter must match, ties are ignored,
// and a list of ordinary words is protected so normal sentences are left alone.
const COMMON_WORDS = new Set((
  "about above after again against almost alone along already also although always another anyone anything around asked " +
  "because become before began begin behind being below better between beyond bigger black bothering brought came cannot " +
  "caught certain change changed child children chronic close could daily doctor during early either else enough even ever " +
  "every everything evening feels feeling feelings felt first found friend front gotten great happen happened happening " +
  "having hello helps herself himself hours however initially inside instead itself keeps known large later lately least " +
  "leave leaves light likely little lives longer looked looks lower makes making maybe means might month months morning " +
  "mother father brother sister mostly mother need needs never night noticed nothing notice often once other others " +
  "outside overall patient people person place please pretty problem problems quite rather really recent recently right " +
  "seems seemed seen several shall should since slowly small smaller someone something sometimes somewhat soon started " +
  "starts staying still stuff suddenly super sure taken takes taking tells thank thanks their theirs there these thing " +
  "things think third those though three through today together tomorrow tonight toward trying twice under until upon " +
  "using usual usually wasnt weeks weird where whether which while whole whose willing within without women would " +
  "write wrong years yesterday young yours worse worst worry worried strange strong stress stressed"
).split(/\s+/));

const WORD_RE = /^[a-z]+$/;
const stripPlural = (w: string) => (w.endsWith("es") ? [w.slice(0, -2), w.slice(0, -1)] : w.endsWith("s") ? [w.slice(0, -1)] : []);

/** Optimal-string-alignment distance, capped: returns max + 1 when the words are further apart than max. */
export function editDistance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const prev2: number[] = new Array(b.length + 1).fill(0);
  let prev: number[] = Array.from({ length: b.length + 1 }, (_, j) => j);
  let cur: number[] = new Array(b.length + 1).fill(0);
  for (let i = 1; i <= a.length; i++) {
    cur[0] = i;
    let rowMin = cur[0];
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, prev2[j - 2] + 1);
      cur[j] = v;
      if (v < rowMin) rowMin = v;
    }
    if (rowMin > max) return max + 1;
    for (let j = 0; j <= b.length; j++) prev2[j] = prev[j];
    [prev, cur] = [cur, prev];
  }
  return prev[b.length];
}

const VOCAB = new Set<string>();
for (const { phrase } of PHRASES) for (const w of phrase.split(" ")) if (w.length >= 4) VOCAB.add(w);
const FIX_CANDIDATES = [...VOCAB].filter(w => w.length >= 5 && WORD_RE.test(w));

function snapWord(w: string): string | null {
  if (w.length < 5 || !WORD_RE.test(w) || VOCAB.has(w) || COMMON_WORDS.has(w) || NEGATORS.includes(w)) return null;
  if (stripPlural(w).some(x => VOCAB.has(x) || COMMON_WORDS.has(x))) return null;
  const max = w.length >= 7 ? 2 : 1;
  let best: string | null = null, bestD = max + 1, tie = false;
  for (const c of FIX_CANDIDATES) {
    if (c[0] !== w[0]) continue;
    const d = editDistance(w, c, max);
    // Two-edit repairs are riskier, so they must also keep the first two letters and the last letter.
    if (d === 2 && (c[1] !== w[1] || c[c.length - 1] !== w[w.length - 1])) continue;
    if (d < bestD) { best = c; bestD = d; tie = false; }
    else if (d === bestD && c !== best) tie = true;
  }
  return best && !tie && bestD <= max ? best : null;
}

/** Returns the text with obvious typos repaired, plus what was changed. Exported for tests. */
export function fixTypos(text: string): { text: string; corrected: Record<string, string> } {
  const corrected: Record<string, string> = {};
  const out = norm(text).split(" ").map(w => {
    const fix = snapWord(w);
    if (fix) { corrected[w] = fix; return fix; }
    return w;
  });
  return { text: out.join(" "), corrected };
}

export interface Extraction { present: string[]; absent: string[]; corrected?: Record<string, string> }

export function extractSymptoms(text: string): Extraction {
  const fixed = fixTypos(text);
  const t = fixed.text;
  const present = new Set<string>();
  const absent = new Set<string>();
  const masked = { v: t };

  for (const { id, re } of PHRASES) {
    re.lastIndex = 0;
    let m: RegExpExecArray | null;
    const s = masked.v;
    const hits: { start: number; end: number }[] = [];
    while ((m = re.exec(s))) {
      const start = m.index + (s[m.index] === " " ? 1 : 0);
      hits.push({ start, end: m.index + m[0].length });
      if (m[0].length === 0) re.lastIndex++;
    }
    if (!hits.length) continue;
    const cid = canon(id);
    let sMasked = s;
    for (const h of hits) {
      // Look back up to 4 words for a negator. A word like "but" or "just" ends the negation ("no fever, just a cough").
      const before = s.slice(0, h.start).trim().split(" ").slice(-4).join(" ");
      let negated = false;
      NEGATOR_RE.lastIndex = 0;
      let lastEnd = -1, nm: RegExpExecArray | null;
      while ((nm = NEGATOR_RE.exec(before))) { lastEnd = nm.index + nm[0].length; if (nm[0].length === 0) NEGATOR_RE.lastIndex++; }
      if (lastEnd >= 0) negated = !BREAKER_RE.test(before.slice(lastEnd));
      (negated ? absent : present).add(cid);
      sMasked = sMasked.slice(0, h.start) + "#".repeat(h.end - h.start) + sMasked.slice(h.end); // prevent shorter phrases re-matching
    }
    masked.v = sMasked;
  }
  for (const a of absent) if (present.has(a)) absent.delete(a);
  return { present: [...present], absent: [...absent], corrected: fixed.corrected };
}
export const LEXICON_IDS = Object.keys(LEXICON).map(canon);
