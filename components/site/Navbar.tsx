import Link from "next/link";
import Image from "next/image";
import ThemeToggle from "./ThemeToggle";
import { site, nav } from "@/content/site";

export default function Navbar() {
  return (
    <header className="nav">
      <nav className="nav-inner" aria-label="Main">
        <Link href="/" className="brand">
          <Image src="/logo.webp" alt="" width={34} height={34} priority />
          <span>{site.name}</span>
        </Link>
        <div className="nav-links">
          {nav.links.map((l) => <Link key={l.href} href={l.href}>{l.label}</Link>)}
        </div>
        <div className="nav-actions">
          <a href={`tel:${site.emergencyNumber}`} className="sos" aria-label={`Call emergency number ${site.emergencyNumber}`}>{site.emergencyLabel}</a>
          <ThemeToggle />
          <Link href="/start" className="btn btn-primary btn-sm">{nav.cta}</Link>
        </div>
      </nav>
    </header>
  );
}
