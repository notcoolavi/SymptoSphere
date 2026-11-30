import Link from "next/link";
import Image from "next/image";
import { MODEL_INFO } from "@/lib/diseaseData";
import metrics from "@/data/metrics.json";
import { site, hero, steps, inside, notice, cta } from "@/content/site";

const Arrow = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
);

const Ico = ({ d }: { d: string }) => (
  <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="wrap hero-grid">
          <div>
            <Link href="/disclaimer" className="pill"><i /> {hero.pill}</Link>
            <h1>{hero.title}</h1>
            <p className="lede">{hero.lede}</p>
            <div className="hero-cta">
              <Link href="/start" className="btn btn-primary">{hero.primaryButton} <Arrow /></Link>
              <Link href="/model" className="btn btn-ghost">{hero.secondaryButton}</Link>
            </div>
            <div className="hero-facts">
              <span>{MODEL_INFO.diseases} conditions</span>
              {hero.facts.map((f) => <span key={f}>{f}</span>)}
            </div>
          </div>

          <div className="demo" aria-label={hero.demo.label}>
            <div className="demo-bar">
              <Image src="/avatar.webp" alt="" width={32} height={32} />
              <b>{site.name}</b>
              <span><i /> {hero.demo.badge}</span>
            </div>
            <div className="demo-body">
              <div className="demo-msg me" style={{ animationDelay: "0.5s" }}>{hero.demo.user}</div>
              <div className="demo-msg ai" style={{ animationDelay: "1.5s" }}>
                {hero.demo.assistant}
                <div className="demo-chips">
                  {hero.demo.chips.map((c) => <span key={c.text} className={c.on ? "on" : undefined}>{c.text}</span>)}
                </div>
              </div>
              <div className="demo-result" style={{ animationDelay: "2.8s" }}>
                <small>{hero.demo.resultLabel}</small>
                <strong>{hero.demo.resultName}</strong>
                <div className="meter"><i style={{ width: `${hero.demo.resultPercent}%` }} /></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="how" className="section">
        <div className="wrap">
          <h2>{steps.title}</h2>
          <div className="steps">
            {steps.items.map((s, i) => (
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
            <h2>{inside.title}</h2>
            <p className="sub">{inside.sub}</p>
          </div>
          <div className="inside-list">
            {inside.items.map((f) => (
              <div className="inside-item" key={f.title}>
                <div className="ico"><Ico d={f.icon} /></div>
                <h3>{f.title}</h3>
                <p>{f.text.replace("{testPatients}", metrics.simulation.testPatients.toLocaleString())}</p>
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
              <h3>{notice.title}</h3>
              <p>{notice.text}</p>
            </div>
            <Link href="/disclaimer" className="btn btn-ghost btn-sm">{notice.button}</Link>
          </div>
        </div>
      </section>

      <section className="cta-band">
        <div className="wrap">
          <h2>{cta.title}</h2>
          <p>{cta.text}</p>
          <Link href="/start" className="btn btn-primary">{cta.button} <Arrow /></Link>
        </div>
      </section>
    </>
  );
}
