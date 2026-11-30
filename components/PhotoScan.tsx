"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { prepareImage, validatePhoto, ScanResult } from "@/lib/photo";

interface Props {
  disabled?: boolean;
  onStart: (previewUrl: string) => void;
  onDone: (r: ScanResult) => void;
  onError: (message: string) => void;
}

const ERRORS: Record<string, string> = {
  not_configured: "Photo scan is not switched on for this site yet. You can still describe your symptoms in words.",
  rate_limited: "You have scanned several photos in the last hour. Please try again later, or describe your symptoms in words.",
  busy: "The photo scanner is very busy right now. Please try again in a few minutes.",
  consent_required: "Please agree to the photo notice first.",
  bad_image: "That photo could not be read. Try a different JPG or PNG.",
  scan_failed: "The photo scan did not work this time. Please try again.",
};

export default function PhotoScan({ disabled, onStart, onDone, onError }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<File | null>(null);
  const [agreed, setAgreed] = useState(false);
  const [busy, setBusy] = useState(false);

  // Close the notice with Escape and lock page scroll while it is open
  useEffect(() => {
    if (!pending) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setPending(null); };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = prev; };
  }, [pending]);

  const choose = (f: File | undefined) => {
    if (!f) return;
    const err = validatePhoto(f);
    if (err) return onError(err);
    if (agreed) run(f); else setPending(f);
  };

  const run = async (file: File) => {
    setPending(null); setBusy(true);
    try {
      const image = await prepareImage(file);
      onStart(`data:image/jpeg;base64,${image}`);
      const res = await fetch("/api/scan-photo", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image, consent: true }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) onError(ERRORS[data?.error] ?? ERRORS.scan_failed);
      else onDone(data as ScanResult);
    } catch {
      onError("Could not read that photo. Try another one, or describe your symptoms in words.");
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <>
      <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => choose(e.target.files?.[0])} />
      <button type="button" className="round" onClick={() => fileRef.current?.click()} disabled={disabled || busy}
        aria-label="Scan a photo of your symptom" title="Scan a photo">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 7a2 2 0 0 1 2-2h2l1.5-2h7L17 5h2a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z" /><circle cx="12" cy="13" r="3.5" />
        </svg>
      </button>

      {/* Rendered on document.body so the chat card's blur and overflow cannot trap or clip it */}
      {pending && createPortal(
        <div className="modal-back" onClick={() => setPending(null)}>
          <div className="modal" role="dialog" aria-modal="true" aria-labelledby="scan-title" onClick={(e) => e.stopPropagation()}>
            <h2 id="scan-title">Before we scan</h2>
            <ul>
              <li>Your photo is shrunk, stripped of location data, and sent securely to an AI service.</li>
              <li>It lists only <strong>visible signs</strong> like redness or swelling. It does not diagnose.</li>
              <li>SymptoSphere does not save the photo.</li>
              <li>Upload only your own photo of the affected area. No private areas, and no other people.</li>
            </ul>
            <label className="agree">
              <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
              <span>I understand and agree to scan this photo.</span>
            </label>
            <div className="modal-actions">
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setPending(null)}>Cancel</button>
              <button type="button" className="btn btn-primary btn-sm" disabled={!agreed} onClick={() => pending && agreed && run(pending)}>Scan photo</button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
