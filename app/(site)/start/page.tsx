import type { Metadata } from "next";
import StartForm from "@/components/site/StartForm";
import Link from "next/link";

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
            Back to home
          </Link>
          <h1>Before you begin.</h1>
          <p className="lede">Two optional details help the match. One confirmation is required, because this is a learning project and not a medical service.</p>
          <ul className="facts">
            <li><Tick /><span><b>Nothing is saved to an account.</b> There is no sign-up. Your answers stay in this browser tab.</span></li>
            <li><Tick /><span><b>Photos are optional.</b> If you scan one, it is resized, stripped of location data and sent to an AI service. It is not stored by SymptoSphere.</span></li>
            <li><Tick /><span><b>Location is optional.</b> If you ask for nearby clinics, your coordinates go to our server and a public map service to find places. They are not stored.</span></li>
            <li><Tick /><span><b>It can be wrong.</b> Treat every result as a starting question for a real doctor, never as an answer.</span></li>
          </ul>
        </div>
        <StartForm />
      </div>
    </section>
  );
}
