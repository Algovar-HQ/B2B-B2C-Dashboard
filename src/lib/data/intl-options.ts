import worldCountries from "world-countries";
import type { SearchableSelectOption } from "@/components/ui/searchable-select";

function formatCallingCode(idd: { root?: string; suffixes?: string[] } | undefined): string {
  if (!idd?.root) return "";
  if (idd.root === "+1") return "+1";
  const suffix = idd.suffixes && idd.suffixes.length === 1 ? idd.suffixes[0] : "";
  return `${idd.root}${suffix}`;
}

export const COUNTRY_OPTIONS: SearchableSelectOption[] = [...worldCountries]
  .filter((c) => Boolean(c.cca2) && Boolean(c.name?.common))
  .sort((a, b) => a.name.common.localeCompare(b.name.common))
  .map((c) => {
    const code = c.cca2.toUpperCase();
    return {
      value: code,
      label: `${c.flag ? `${c.flag} ` : ""}${c.name.common}`,
      secondary: code,
      keywords: `${c.name.common} ${c.name.official ?? ""} ${code} ${c.cca3 ?? ""}`,
    };
  });

export const PHONE_COUNTRY_OPTIONS: SearchableSelectOption[] = [...worldCountries]
  .filter((c) => Boolean(c.cca2) && Boolean(formatCallingCode(c.idd)))
  .sort((a, b) => a.name.common.localeCompare(b.name.common))
  .map((c) => {
    const code = c.cca2.toUpperCase();
    const dialCode = formatCallingCode(c.idd);
    return {
      value: code,
      label: `${c.flag ? `${c.flag} ` : ""}${c.name.common} (${dialCode})`,
      secondary: code,
      keywords: `${c.name.common} ${code} ${dialCode} ${dialCode.replace("+", "")}`,
    };
  });

function getUtcOffsetLabel(timeZone: string): string {
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone,
      timeZoneName: "shortOffset",
    }).formatToParts(new Date());
    const offset = parts.find((p) => p.type === "timeZoneName")?.value ?? "GMT";
    return offset.replace("GMT", "UTC");
  } catch {
    return "UTC";
  }
}

const FALLBACK_TIMEZONES = [
  "UTC",
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "America/Toronto",
  "Europe/London",
  "Europe/Paris",
  "Europe/Berlin",
  "Asia/Dubai",
  "Asia/Kolkata",
  "Asia/Dhaka",
  "Asia/Singapore",
  "Asia/Tokyo",
  "Australia/Sydney",
];

let cachedTimezoneOptions: SearchableSelectOption[] | null = null;

export function getTimezoneOptions(): SearchableSelectOption[] {
  if (cachedTimezoneOptions) return cachedTimezoneOptions;

  const rawZones =
    typeof Intl !== "undefined" && typeof Intl.supportedValuesOf === "function"
      ? Intl.supportedValuesOf("timeZone")
      : FALLBACK_TIMEZONES;

  const zones = rawZones.includes("UTC") ? rawZones : ["UTC", ...rawZones];

  cachedTimezoneOptions = zones.map((tz) => {
    const offset = getUtcOffsetLabel(tz);
    const region = tz.includes("/") ? tz.split("/")[0] : "Global";
    return {
      value: tz,
      label: tz.replace(/_/g, " "),
      secondary: offset,
      keywords: `${tz} ${tz.replace(/_/g, " ")} ${offset} ${region}`,
    };
  });

  return cachedTimezoneOptions;
}
