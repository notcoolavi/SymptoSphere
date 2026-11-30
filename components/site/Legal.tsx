import Link from "next/link";
import type { ReactNode } from "react";

export interface LegalSection { id: string; title: string; body: ReactNode }

export default function Legal({ title, intro, updated, callout, sections }: {
  title: string; intro: string; updated: string; callout?: ReactNode; sections: LegalSection[];
}) {
  return (
    <div className="legal">
      <div className="wrap">
        <div className="legal-head">
          <Link href="/" className="crumb">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
            Back to home
          </Link>
          <h1>{title}</h1>
          <p>{intro}</p>
          <small>Last updated {updated}</small>
        </div>
        <div className="legal-grid">
          <nav className="toc" aria-label="On this page">
            <b>On this page</b>
            {sections.map((s) => <a key={s.id} href={`#${s.id}`}>{s.title}</a>)}
          </nav>
          <article className="prose">
            {callout}
            {sections.map((s) => (
              <section key={s.id} id={s.id}>
                <h2>{s.title}</h2>
                {s.body}
              </section>
            ))}
          </article>
        </div>
      </div>
    </div>
  );
}
