"use client";

import { useState } from "react";
import { CareResult, findCare, orderForDisplay } from "@/lib/nearbyCare";
import { useEmergency } from "./EmergencyLine";

type State =
  | { s: "idle" }
  | { s: "locating" }
  | { s: "loading" }
  | { s: "done"; result: CareResult }
  | { s: "error"; msg: string };

function getPosition(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      reject(new Error("Location is not supported by this browser. You can still search for a clinic by name on a map."));
      return;
    }
    navigator.geolocation.getCurrentPosition(resolve, (err) => {
      reject(new Error(err.code === err.PERMISSION_DENIED
        ? "Location permission was denied. Allow location in your browser settings and try again."
        : "Could not get your location. Try again, or check that GPS is on."));
    }, { enableHighAccuracy: false, timeout: 12000, maximumAge: 5 * 60 * 1000 });
  });
}

export default function NearbyCare({ urgent }: { urgent: boolean }) {
  const [st, setSt] = useState<State>({ s: "idle" });
  const emergency = useEmergency();

  const find = async () => {
    try {
      setSt({ s: "locating" });
      const pos = await getPosition();
      const at = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      setSt({ s: "loading" });
      const result = await findCare(at.lat, at.lng);
      setSt({ s: "done", result });
    } catch (e) {
      setSt({ s: "error", msg: e instanceof Error ? e.message : "Something went wrong." });
    }
  };

  return (
    <div className="care">
      <h3>See a doctor</h3>
      <p>
        {urgent
          ? "Based on what you described, please get medical care now."
          : "A doctor can confirm what is causing your symptoms and advise on next steps. Contact one if symptoms are severe, last more than a few days, or get worse."}
      </p>
      <p>{emergency.sentence}</p>

      {(st.s === "idle" || st.s === "error") && (
        <button type="button" className="btn btn-ghost btn-sm" onClick={find}>Find hospitals and clinics near me</button>
      )}
      {st.s === "locating" && <div className="care-status">Getting your location...</div>}
      {st.s === "loading" && <div className="care-status">Searching nearby care...</div>}
      {st.s === "error" && <div role="alert" className="care-error">{st.msg}</div>}

      {st.s === "done" && st.result.sites.length === 0 && (
        <p>No hospitals or clinics were found within {st.result.radiusKm} km. Call {emergency.general} or search &ldquo;hospital near me&rdquo; in your maps app.</p>
      )}

      {st.s === "done" && st.result.sites.length > 0 && (
        <div className="sites">
          {orderForDisplay(st.result.sites, urgent).slice(0, 8).map((site) => (
            <div key={site.id} className="site">
              <div className="site-top">
                <strong>{site.name}</strong>
                <span>{site.distanceKm < 1 ? `${Math.round(site.distanceKm * 1000)} m` : `${site.distanceKm.toFixed(1)} km`}</span>
              </div>
              <small>{site.kind}{site.emergency ? " · emergency department" : ""}</small>
              {site.address && <address>{site.address}</address>}
              {site.hours && <small className="hours">Hours listed: {site.hours}</small>}
              <div className="links">
                {site.phone
                  ? <a href={`tel:${site.phone}`}>Call {site.phone}</a>
                  : <span>Phone not listed. Use directions{emergency.ambulance ? `, or call ${emergency.ambulance} for an ambulance` : ""}.</span>}
                <a href={`https://www.google.com/maps/dir/?api=1&destination=${site.lat},${site.lng}`} target="_blank" rel="noopener noreferrer">Directions</a>
              </div>
            </div>
          ))}
        </div>
      )}

      {st.s === "done" && (
        <div className="care-foot">
          <button type="button" className="btn btn-ghost btn-sm" onClick={find}>Refresh</button>
          <span>Listings come from {st.result.source === "google" ? "Google Places" : "OpenStreetMap"} and may be out of date. Confirm hours and phone before travelling.</span>
        </div>
      )}
    </div>
  );
}
