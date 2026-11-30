import Link from "next/link";
import Image from "next/image";

export default function Navbar() {
  return (
    <header className="nav">
      <nav className="nav-inner" aria-label="Main">
        <Link href="/" className="brand">
          <Image src="/logo.webp" alt="" width={34} height={34} priority />
          <span>SymptoSphere</span>
        </Link>
        <div className="nav-links">
          <Link href="/#how">Steps</Link>
          <Link href="/#inside">What&rsquo;s inside</Link>
          <Link href="/model">How it works</Link>
          <Link href="/terms">Terms</Link>
          <Link href="/disclaimer">Disclaimer</Link>
        </div>
        <div className="nav-actions">
          <a href="tel:112" className="sos" aria-label="Call emergency number 112">Emergency 112</a>
          <Link href="/start" className="btn btn-primary btn-sm">Start a check</Link>
        </div>
      </nav>
    </header>
  );
}
