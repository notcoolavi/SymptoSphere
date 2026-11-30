import Link from "next/link";
import Image from "next/image";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <Link href="/" className="brand">
            <Image src="/logo.webp" alt="" width={30} height={30} />
            <span>SymptoSphere</span>
          </Link>
          <p>
            A student project built to explore symptom matching. It is not a medical service and must not be used for real
            health decisions.
          </p>
        </div>
        <div className="footer-cols">
          <div>
            <h4>Product</h4>
            <Link href="/start">Start a check</Link>
            <Link href="/#how">How it works</Link>
            <Link href="/#inside">What&rsquo;s inside</Link>
            <Link href="/model">Model card and tests</Link>
          </div>
          <div>
            <h4>Legal</h4>
            <Link href="/terms">Terms and conditions</Link>
            <Link href="/disclaimer">Project disclaimer</Link>
            <a href="https://github.com/404avinotfound/SymptoSphere" target="_blank" rel="noopener noreferrer">Source on GitHub</a>
          </div>
        </div>
      </div>
      <div className="footer-base">
        <span>In an emergency call 112 (India) or your local emergency number.</span>
        <span>Built by 404avinotfound, B.Tech CSE.</span>
      </div>
    </footer>
  );
}
