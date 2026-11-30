import Link from "next/link";
import Image from "next/image";
import { site, footer } from "@/content/site";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <Link href="/" className="brand">
            <Image src="/logo.webp" alt="" width={30} height={30} />
            <span>{site.name}</span>
          </Link>
          <p>{footer.about}</p>
        </div>
        <div className="footer-cols">
          <div>
            <h4>{footer.productTitle}</h4>
            {footer.product.map((l) => <Link key={l.href} href={l.href}>{l.label}</Link>)}
          </div>
          <div>
            <h4>{footer.legalTitle}</h4>
            {footer.legal.map((l) => <Link key={l.href} href={l.href}>{l.label}</Link>)}
            <a href={site.githubUrl} target="_blank" rel="noopener noreferrer">{footer.githubLabel}</a>
          </div>
        </div>
      </div>
      <div className="footer-base">
        <span>{footer.emergencyLine}</span>
        <span>{site.builtBy}</span>
      </div>
    </footer>
  );
}
