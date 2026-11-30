import Link from "next/link";
import Image from "next/image";
import { MODEL_INFO } from "@/lib/diseaseData";
import metrics from "@/data/metrics.json";

const Arrow = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
);

const Ico = ({ d }: { d: string }) => (
  <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);

const steps = [
  { title: "Tell us how you feel", text: "Type it in your own words, or add a photo of what you can see. No medical vocabulary needed." },
  { title: "See what it could be", text: "The three closest matches, how confident the match is, and which of your symptoms lined up." },
  { title: "Know what to do next", text: "Simple home care tips, urgent warning signs, and hospitals or clinics near you." },
];

const inside = [
  { d: "M4 6h16M4 12h10M4 18h14", title: "Plain-language input", text: "Write “my head is pounding and I keep throwing up, no fever” and the right symptoms are picked out, including the ones you don’t have." },
  { d: "M3 7a2 2 0 0 1 2-2h2l1.5-2h7L17 5h2a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z", title: "Photo scan", text: "Add a photo of a rash, swelling or red eyes. Only visible signs are listed, and they join your written symptoms." },
  { d: "M12 9v4m0 4h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z", title: "Urgent warning detection", text: "Combinations such as chest pain with arm pain trigger a clear banner telling you to seek emergency care." },
  { d: "M3 3v18h18M7 15l4-4 3 3 5-6", title: "Tested, and honest about it", text: `Scored on ${metrics.simulation.testPatients.toLocaleString()} simulated patients, with a public model card that lists where it falls short.` },
  { d: "M12 21s-7-6.2-7-11a7 7 0 1 1 14 0c0 4.8-7 11-7 11zM12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4z", title: "Care near you", text: "Find nearby hospitals and clinics with distance, directions and a tap-to-call number when one is listed." },
];

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="wrap hero-grid">
          <div>
            <Link href="/disclaimer" className="pill"><i /> Student project, not a medical service</Link>
            <h1>Feeling unwell? Start with a clearer picture.</h1>
            <p className="lede">
              Describe your symptoms or scan a photo. SymptoSphere shows what they may point to, simple home care tips and where to find a doctor. Free, with no account.
            </p>
            <div className="hero-cta">
              <Link href="/start" className="btn btn-primary">Start a symptom check <Arrow /></Link>
              <Link href="/model" className="btn btn-ghost">See how it works</Link>
            </div>
            <div className="hero-facts">
              <span>{MODEL_INFO.diseases} conditions</span>
              <span>Urgent warning checks</span>
              <span>Home care only, no medicine</span>
            </div>
          </div>

          <div className="demo" aria-label="Example conversation">
            <div className="demo-bar">
              <Image src="/avatar.webp" alt="" width={32} height={32} />
              <b>SymptoSphere</b>
              <span><i /> Example</span>
            </div>
            <div className="demo-body">
              <div className="demo-msg me" style={{ animationDelay: "0.5s" }}>I have a fever and a sore throat, but no cough.</div>
              <div className="demo-msg ai" style={{ animationDelay: "1.5s" }}>
                I picked up fever and sore throat, and noted that you don&rsquo;t have a cough. Anything else?
                <div className="demo-chips">
                  <span className="on">fever</span><span className="on">sore throat</span><span>headache</span><span>chills</span><span>fatigue</span>
                </div>
              </div>
              <div className="demo-result" style={{ animationDelay: "2.8s" }}>
                <small>Closest match</small>
                <strong>Strep Throat</strong>
                <div className="meter"><i style={{ width: "54%" }} /></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="how" className="section">
        <div className="wrap">
          <h2>Three steps, about a minute.</h2>
          <div className="steps">
            {steps.map((s, i) => (
              <div className="step" key={s.title}>
                <div className="n">{i + 1}</div>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="inside" className="section">
        <div className="wrap inside">
          <div>
            <h2>Built to be clear, and careful.</h2>
            <p className="sub">Everything runs in the open: no hidden scoring, no medicine advice, and a warning whenever something looks urgent.</p>
          </div>
          <div className="inside-list">
            {inside.map((f) => (
              <div className="inside-item" key={f.title}>
                <div className="ico"><Ico d={f.d} /></div>
                <h3>{f.title}</h3>
                <p>{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 64, paddingBottom: 64 }}>
        <div className="wrap">
          <div className="notice" role="note">
            <div className="ico">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 9v4m0 4h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" /></svg>
            </div>
            <div>
              <h3>This is a student project, not a real health tool.</h3>
              <p>It was built to learn and to demonstrate. Results can be wrong, nothing here is medical advice, and it must never replace a doctor. In an emergency, call 112 (India) or your local emergency number.</p>
            </div>
            <Link href="/disclaimer" className="btn btn-ghost btn-sm">Read the disclaimer</Link>
          </div>
        </div>
      </section>

      <section className="cta-band">
        <div className="wrap">
          <h2>Ready when you are.</h2>
          <p>You will review the terms, optionally set your age and sex, and then start the conversation.</p>
          <Link href="/start" className="btn btn-primary">Start a symptom check <Arrow /></Link>
        </div>
      </section>
    </>
  );
}
