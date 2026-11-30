"use client";
import Link from "next/link";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", textAlign: "center", padding: "2rem" }}>
      <div>
        <h2 className="serif" style={{ fontSize: 44, lineHeight: 1.05 }}>Something went wrong.</h2>
        <p style={{ color: "var(--soft)", margin: "14px 0 26px" }}>Your symptoms were not sent anywhere. Please try again.</p>
        <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
          <button type="button" className="btn btn-primary btn-sm" onClick={reset}>Try again</button>
          <Link href="/" className="btn btn-ghost btn-sm">Go home</Link>
        </div>
      </div>
    </div>
  );
}
