import type { Metadata } from "next";
import StartForm from "@/components/site/StartForm";
import Link from "next/link";
import { start } from "@/content/site";

export const metadata: Metadata = { title: "Start a symptom check" };

const Tick = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M8.5 12.5l2.5 2.5 4.5-5" /></svg>
);

export default function StartPage() {
  return (
    <section className="start">
      <div className="wrap start-grid">
        <div>
          <Link href="/" className="crumb">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
            {start.back}
          </Link>
          <h1>{start.title}</h1>
          <p className="lede">{start.lede}</p>
          <ul className="facts">
            {start.facts.map((f) => <li key={f.bold}><Tick /><span><b>{f.bold}</b> {f.text}</span></li>)}
          </ul>
        </div>
        <StartForm />
      </div>
    </section>
  );
}
