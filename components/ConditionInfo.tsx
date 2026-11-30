"use client";
import { useState } from "react";

interface Info { title: string; summary: string | null; url: string; source: string; license: string }
type State = { s: "idle" } | { s: "loading" } | { s: "done"; info: Info } | { s: "error"; msg: string };

/** "About this condition": loads a short Wikipedia summary the first time it is opened. */
export default function ConditionInfo({ name }: { name: string }) {
  const [st, setSt] = useState<State>({ s: "idle" });

  const load = async () => {
    if (st.s === "loading" || st.s === "done") return;
    setSt({ s: "loading" });
    try {
      const res = await fetch(`/api/condition-info?name=${encodeURIComponent(name)}`);
      if (!res.ok) throw new Error();
      setSt({ s: "done", info: (await res.json()) as Info });
    } catch {
      setSt({ s: "error", msg: "Could not load background information right now." });
    }
  };

  return (
    <details className="about" onToggle={(e) => { if ((e.currentTarget as HTMLDetailsElement).open) void load(); }}>
      <summary>About {name}</summary>
      <div className="about-body" aria-live="polite">
        {st.s === "loading" && <p className="muted">Loading...</p>}
        {st.s === "error" && <p className="muted">{st.msg} <button type="button" className="linkish" onClick={() => { setSt({ s: "idle" }); void load(); }}>Try again</button></p>}
        {st.s === "done" && (
          <>
            {st.info.summary ? <p>{st.info.summary}</p> : <p className="muted">A short description is not available. The article below covers it in full.</p>}
            <p className="muted">
              Source: <a href={st.info.url} target="_blank" rel="noopener noreferrer">{st.info.title} on Wikipedia</a> ({st.info.license}). Background only, not advice for your situation.
            </p>
          </>
        )}
      </div>
    </details>
  );
}
