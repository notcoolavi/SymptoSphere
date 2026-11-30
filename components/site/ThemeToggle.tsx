"use client";
import { useEffect, useState } from "react";
import { site } from "@/content/site";

/**
 * Light / dark switch. The theme is applied by a tiny script in app/layout.tsx before the page paints
 * (so there is no flash), and the choice is remembered in this browser.
 */
export default function ThemeToggle() {
  const [dark, setDark] = useState(false);

  useEffect(() => { setDark(document.documentElement.getAttribute("data-theme") === "dark"); }, []);

  const flip = () => {
    const next = dark ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    setDark(!dark);
    try { localStorage.setItem("theme", next); } catch { /* private mode: still works for this visit */ }
  };

  const label = dark ? site.theme.toLight : site.theme.toDark;
  return (
    <button type="button" className="theme-toggle" onClick={flip} aria-label={label} title={label}>
      <svg className="moon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" /></svg>
      <svg className="sun" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
    </button>
  );
}
