/**
 * Emergency numbers by country, chosen from the browser's time zone (a better guide to where someone physically is
 * than their language setting). Only well-known national numbers are listed. Anything unrecognised gets a generic
 * message, because 112 is the GSM standard that most mobile networks route to local emergency services.
 */
export interface EmergencyInfo { general: string; ambulance?: string; country: string | null; sentence: string }

const IN: EmergencyInfo = { general: "112", ambulance: "108", country: "India", sentence: "Emergency: call 112 (India, general) or 108 (ambulance)." };
const GENERIC: EmergencyInfo = { general: "112", country: null, sentence: "Emergency: call your local emergency number. 112 works on most mobile networks worldwide." };

const mk = (country: string, general: string, ambulance?: string): EmergencyInfo => ({
  general, ambulance, country,
  sentence: `Emergency (${country}): call ${general}${ambulance && ambulance !== general ? ` or ${ambulance} (ambulance)` : ""}.`,
});

export function emergencyFor(timeZone?: string): EmergencyInfo {
  const tz = timeZone ?? "";
  if (!tz) return IN;
  if (tz === "Asia/Kolkata" || tz === "Asia/Calcutta") return IN;
  if (/^America\/(New_York|Chicago|Denver|Los_Angeles|Phoenix|Anchorage|Detroit|Boise|Indiana\/|Kentucky\/|Juneau|Adak|Menominee)/.test(tz) || tz === "Pacific/Honolulu") return mk("United States", "911");
  if (/^America\/(Toronto|Vancouver|Edmonton|Winnipeg|Halifax|St_Johns|Regina|Montreal|Moncton|Glace_Bay|Whitehorse|Yellowknife|Iqaluit)/.test(tz)) return mk("Canada", "911");
  if (tz === "Europe/London") return mk("United Kingdom", "999", "112");
  if (tz === "Europe/Dublin") return mk("Ireland", "112", "999");
  if (/^Australia\//.test(tz)) return mk("Australia", "000");
  if (tz === "Pacific/Auckland") return mk("New Zealand", "111");
  if (/^Europe\//.test(tz) && !/(Moscow|Minsk|Istanbul|Kyiv|Kiev|Chisinau|Simferopol|Volgograd|Kirov|Samara|Saratov|Astrakhan|Ulyanovsk)/.test(tz)) return mk("Europe", "112");
  return GENERIC;
}

export const defaultEmergency = IN;
