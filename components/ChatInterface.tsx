"use client";
import { useState, useRef, useEffect, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { predictDiseases, getSuggestedSymptoms, suggestNextSymptoms, isScorable, prettySymptom, PredictionResult, Profile, AgeGroup, Sex } from "@/lib/diseaseData";
import { extractSymptoms } from "@/lib/nlp";
import { getRuleChatResponse } from "@/lib/chatEngine";
import { loadSession, updateProfile } from "@/lib/session";
import SymptomChips from "./SymptomChips";
import DiseaseResults from "./DiseaseResults";
import PhotoScan from "./PhotoScan";
import EmergencyLine from "./EmergencyLine";
import { ScanResult } from "@/lib/photo";

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  type?: "text" | "symptoms" | "results";
  suggestedSymptoms?: string[];
  results?: PredictionResult[];
  selected?: string[];
  image?: string;
  photoSigns?: string[];
  scanning?: boolean;
}

const STARTERS = [
  "I have a fever and a sore throat, but no cough",
  "A headache since this morning and I feel sick",
  "An itchy red rash on my arm",
];
const AGES: [AgeGroup | "", string][] = [["", "Any"], ["child", "Under 13"], ["teen", "13 to 19"], ["adult", "20 to 64"], ["senior", "65+"]];
const SEXES: [Sex | "", string][] = [["", "Any"], ["female", "Female"], ["male", "Male"]];

export default function ChatInterface() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [selectedSymptoms, setSelectedSymptoms] = useState<Set<string>>(new Set());
  const [userTurnCount, setUserTurnCount] = useState(0);
  const [isTyping, setIsTyping] = useState(false);
  const [profile, setProfile] = useState<Profile>({});
  const [photoSigns, setPhotoSigns] = useState<Set<string>>(new Set());
  const [panelOpen, setPanelOpen] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // The chat is only reachable after the start page (terms accepted)
  useEffect(() => {
    const s = loadSession();
    if (!s) { router.replace("/start"); return; }
    setProfile(s.profile ?? {});
    setReady(true);
  }, [router]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, isTyping]);

  // Grow the textarea with its content
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 140) + "px";
  }, [input]);

  const changeProfile = (patch: Profile) => {
    const next = { ...profile, ...patch };
    setProfile(next);
    updateProfile(next);
  };

  const toggleSymptom = useCallback((sym: string) => {
    setSelectedSymptoms((prev) => {
      const next = new Set(prev);
      if (next.has(sym)) next.delete(sym); else next.add(sym);
      return next;
    });
  }, []);

  const runPrediction = useCallback(() => {
    if (selectedSymptoms.size === 0) return;
    const syms = [...selectedSymptoms];
    const results = predictDiseases(syms, profile);
    setMessages((prev) => [
      ...prev,
      { role: "user", content: `Check ${syms.length} symptom${syms.length > 1 ? "s" : ""}: ${syms.map(prettySymptom).join(", ")}` },
      { role: "assistant", content: "Here are the closest matches for your symptoms. This is an estimate, so please confirm with a health professional.", type: "results", results, selected: syms, photoSigns: [...photoSigns].filter((x) => syms.includes(x)) },
    ]);
  }, [selectedSymptoms, profile, photoSigns]);

  const resetChat = () => {
    setMessages([]);
    setSelectedSymptoms(new Set());
    setPhotoSigns(new Set());
    setUserTurnCount(0);
    setInput("");
    setIsTyping(false);
    setPanelOpen(false);
  };

  const send = (raw: string) => {
    const text = raw.trim();
    if (!text || isTyping) return;
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: text }]);

    // 1. Understand free text: add mentioned symptoms, drop ones the user says they don't have
    const ex = extractSymptoms(text);
    const nextSel = new Set(selectedSymptoms);
    ex.present.forEach((s) => nextSel.add(s));
    ex.absent.forEach((s) => nextSel.delete(s));
    setSelectedSymptoms(nextSel);

    // 2. Decide the reply
    const rule = getRuleChatResponse(text, userTurnCount);
    let content = rule.text;
    let showChips = rule.showSymptoms;
    let chips = rule.symptoms.length > 0 ? rule.symptoms : getSuggestedSymptoms(text);

    const enough = ex.present.length >= 2 || (ex.present.length >= 1 && (userTurnCount >= 1 || nextSel.size >= 2));
    if (enough) {
      const noted = ex.absent.length ? ` Noted that you don't have: ${ex.absent.map(prettySymptom).join(", ")}.` : "";
      content = `I picked up: ${ex.present.map(prettySymptom).join(", ")}.${noted}\n\nTap anything else that applies, then see the possible matches.`;
      chips = suggestNextSymptoms([...nextSel], 8, profile);
      showChips = true;
    }
    const list = [...new Set([...nextSel, ...chips])].filter(isScorable).slice(0, 18);

    setUserTurnCount((n) => n + 1);
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      setMessages((prev) => [...prev, { role: "assistant", content, type: showChips ? "symptoms" : "text", suggestedSymptoms: showChips ? list : undefined }]);
    }, 500);
  };

  const onPhotoStart = (url: string) => {
    setMessages((prev) => [...prev, { role: "user", content: "Scanning my photo...", image: url, scanning: true }]);
    setIsTyping(true);
  };
  const onPhotoDone = (r: ScanResult) => {
    setIsTyping(false);
    setMessages((prev) => prev.map((m) => (m.scanning ? { ...m, scanning: false, content: "Photo uploaded" } : m)));
    if (r.quality !== "ok" || r.signs.length === 0) {
      const why = r.quality === "not_skin" ? "I could not see a body area in that photo." : r.quality === "poor" ? "That photo was too blurry or dark to read." : "I did not see any clear signs in that photo.";
      setMessages((prev) => [...prev, { role: "assistant", type: "text", content: `${why} Try a bright, close, in-focus photo of the area, or describe how you feel in words.` }]);
      return;
    }
    const nextSel = new Set(selectedSymptoms);
    r.signs.forEach((x) => nextSel.add(x));
    setSelectedSymptoms(nextSel);
    setPhotoSigns((prev) => new Set([...prev, ...r.signs]));
    const list = [...new Set([...nextSel, ...suggestNextSymptoms([...nextSel], 8, profile)])].filter(isScorable).slice(0, 18);
    const seen = r.signs.map(prettySymptom).join(", ");
    setMessages((prev) => [...prev, {
      role: "assistant", type: "symptoms", suggestedSymptoms: list,
      content: `From your photo I can see: ${seen}.${r.notes ? `\n\n${r.notes}` : ""}\n\nI added these to your symptoms. A photo only shows what is visible, so tell me how you feel too (fever, itching, pain...), then see the possible matches.`,
    }]);
  };
  const onPhotoError = (msg: string) => {
    setIsTyping(false);
    setMessages((prev) => [...prev.map((m) => (m.scanning ? { ...m, scanning: false, content: "Photo not scanned" } : m)), { role: "assistant", type: "text", content: msg }]);
  };

  const focusInput = () => { textareaRef.current?.focus(); };

  if (!ready) return <div className="app" aria-busy="true" />;

  const lastChipsIndex = messages.reduce((acc, m, i) => (m.type === "symptoms" ? i : acc), -1);
  const empty = messages.length === 0 && !isTyping;

  return (
    <div className="app">
      <header className="app-bar">
        <Link href="/" className="brand"><Image src="/logo.webp" alt="" width={32} height={32} /><span>SymptoSphere</span></Link>
        <span className="live"><i /> Student project</span>
        <span className="spacer" />
        <button type="button" className="icon-btn only-mobile" onClick={() => setPanelOpen((v) => !v)} aria-expanded={panelOpen} aria-controls="side">
          {panelOpen ? "Close" : `Details${selectedSymptoms.size ? ` (${selectedSymptoms.size})` : ""}`}
        </button>
        <button type="button" className="icon-btn" onClick={resetChat} aria-label="Start a new check">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7M3 4v5h5" /></svg>
          <span className="hide-xs">New check</span>
        </button>
        <Link href="/" className="icon-btn hide-xs">Exit</Link>
      </header>

      <div className="app-note" role="note">
        <span>For education only. Not medical advice. In an emergency call 112.</span>
        <Link href="/disclaimer" target="_blank">Disclaimer</Link>
      </div>

      <div className="app-body">
        <aside id="side" className={`side${panelOpen ? " open" : ""}`} aria-label="Your details">
          <div>
            <h3>About you</h3>
            <div className="side-field">
              <span>Age group</span>
              <div className="seg" role="radiogroup" aria-label="Age group">
                {AGES.map(([v, l]) => <button key={v || "any"} type="button" role="radio" aria-checked={(profile.age ?? "") === v} onClick={() => changeProfile({ age: (v || undefined) as AgeGroup | undefined })}>{l}</button>)}
              </div>
            </div>
            <div className="side-field">
              <span>Sex</span>
              <div className="seg" role="radiogroup" aria-label="Sex">
                {SEXES.map(([v, l]) => <button key={v || "any"} type="button" role="radio" aria-checked={(profile.sex ?? "") === v} onClick={() => changeProfile({ sex: (v || undefined) as Sex | undefined })}>{l}</button>)}
              </div>
            </div>
          </div>

          <div>
            <h3>Your symptoms</h3>
            {selectedSymptoms.size === 0 ? (
              <p className="empty-tags">Nothing yet. Symptoms you mention or tap will collect here.</p>
            ) : (
              <div className="tags">
                {[...selectedSymptoms].map((s) => (
                  <span key={s} className={`tag${photoSigns.has(s) ? " photo" : ""}`}>
                    {prettySymptom(s)}
                    <button type="button" onClick={() => toggleSymptom(s)} aria-label={`Remove ${prettySymptom(s)}`}>
                      <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true"><path d="M2 2l6 6M8 2L2 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="sos-card"><EmergencyLine /></div>
        </aside>

        <section className="stream" aria-label="Conversation">
          <div ref={scrollRef} className="stream-scroll">
            <div className="stream-inner" aria-live="polite">
              {empty && (
                <div className="empty">
                  <Image className="mascot" src="/chat-decor.webp" alt="" width={180} height={180} />
                  <h1>How are you feeling today?</h1>
                  <p>Describe it in your own words, or add a photo of what you can see.</p>
                  <div className="starters">
                    {STARTERS.map((s) => <button key={s} type="button" onClick={() => send(s)}>{s}</button>)}
                  </div>
                </div>
              )}

              {messages.map((msg, i) => msg.role === "user" ? (
                <div key={i} className="msg user">
                  <div className="bubble">
                    {msg.image && (
                      <div className={msg.scanning ? "scan-frame" : undefined}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img className="shot" src={msg.image} alt="Photo you uploaded" />
                      </div>
                    )}
                    {msg.content}
                  </div>
                </div>
              ) : (
                <div key={i} className="msg">
                  <Image className="av" src="/avatar.webp" alt="" width={36} height={36} />
                  <div>
                    <div className="who">SymptoSphere</div>
                    <div className="text">{msg.content}</div>
                    {msg.type === "symptoms" && msg.suggestedSymptoms && i === lastChipsIndex && (
                      <SymptomChips symptoms={msg.suggestedSymptoms} selected={selectedSymptoms} onToggle={toggleSymptom} onPredict={runPrediction} onAddMore={focusInput} totalSelected={selectedSymptoms.size} />
                    )}
                    {msg.type === "results" && msg.results && <DiseaseResults results={msg.results} selected={msg.selected} photoSigns={msg.photoSigns} />}
                  </div>
                </div>
              ))}

              {isTyping && (
                <div className="msg">
                  <Image className="av" src="/avatar.webp" alt="" width={36} height={36} />
                  <div><div className="who">SymptoSphere</div><div className="typing" aria-label="SymptoSphere is typing"><i /><i /><i /></div></div>
                </div>
              )}
            </div>
          </div>

          <div className="composer">
            <div className="composer-inner">
              <div className="composer-box">
                <PhotoScan disabled={isTyping} onStart={onPhotoStart} onDone={onPhotoDone} onError={onPhotoError} />
                <textarea
                  ref={textareaRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input); } }}
                  placeholder="Describe how you feel..."
                  aria-label="Describe how you feel"
                  rows={1}
                />
                <button type="button" className="round send" onClick={() => send(input)} disabled={!input.trim() || isTyping} aria-label="Send message">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7" /></svg>
                </button>
              </div>
              <div className="composer-hint">Enter to send. Shift + Enter for a new line.</div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
