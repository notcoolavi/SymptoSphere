"use client";
import { useEffect, useState } from "react";
import { defaultEmergency, emergencyFor, EmergencyInfo } from "@/lib/emergency";

/** Emergency number for where the person probably is. Starts with the India default, then refines from the time zone. */
export function useEmergency(): EmergencyInfo {
  const [info, setInfo] = useState<EmergencyInfo>(defaultEmergency);
  useEffect(() => {
    try { setInfo(emergencyFor(Intl.DateTimeFormat().resolvedOptions().timeZone)); } catch { /* keep default */ }
  }, []);
  return info;
}

export default function EmergencyLine() {
  const e = useEmergency();
  return (
    <>
      <b>Emergency</b>
      Call <a href={`tel:${e.general}`}>{e.general}</a>
      {e.ambulance && e.ambulance !== e.general && <> or <a href={`tel:${e.ambulance}`}>{e.ambulance}</a> for an ambulance</>}
      {e.country ? "" : " (works on most mobile networks)"}. Do not wait for a result here.
    </>
  );
}
