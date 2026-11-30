import Link from "next/link";

export default function NotFound() {
  return (
    <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", textAlign: "center", padding: "2rem" }}>
      <div>
        <h1 className="serif" style={{ fontSize: 56, lineHeight: 1 }}>Page not found.</h1>
        <p style={{ color: "var(--soft)", margin: "14px 0 26px" }}>That page does not exist.</p>
        <Link href="/" className="btn btn-primary btn-sm">Go home</Link>
      </div>
    </div>
  );
}
