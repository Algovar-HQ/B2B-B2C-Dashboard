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

const STANDARD_LANGUAGE_CODES: ReadonlyArray<{ code: string; name: string }> = [
  { code: "en", name: "English" },
  { code: "en-US", name: "English (United States)" },
  { code: "en-GB", name: "English (United Kingdom)" },
  { code: "bn", name: "Bengali" },
  { code: "ar", name: "Arabic" },
  { code: "ar-AE", name: "Arabic (UAE)" },
  { code: "ar-SA", name: "Arabic (Saudi Arabia)" },
  { code: "fr", name: "French" },
  { code: "fr-CA", name: "French (Canada)" },
  { code: "es", name: "Spanish" },
  { code: "es-MX", name: "Spanish (Mexico)" },
  { code: "de", name: "German" },
  { code: "it", name: "Italian" },
  { code: "pt", name: "Portuguese" },
  { code: "pt-BR", name: "Portuguese (Brazil)" },
  { code: "nl", name: "Dutch" },
  { code: "ru", name: "Russian" },
  { code: "uk", name: "Ukrainian" },
  { code: "pl", name: "Polish" },
  { code: "tr", name: "Turkish" },
  { code: "hi", name: "Hindi" },
  { code: "ur", name: "Urdu" },
  { code: "ta", name: "Tamil" },
  { code: "te", name: "Telugu" },
  { code: "mr", name: "Marathi" },
  { code: "gu", name: "Gujarati" },
  { code: "pa", name: "Punjabi" },
  { code: "zh-CN", name: "Chinese (Simplified)" },
  { code: "zh-TW", name: "Chinese (Traditional)" },
  { code: "ja", name: "Japanese" },
  { code: "ko", name: "Korean" },
  { code: "vi", name: "Vietnamese" },
  { code: "th", name: "Thai" },
  { code: "id", name: "Indonesian" },
  { code: "ms", name: "Malay" },
  { code: "fil", name: "Filipino" },
  { code: "fa", name: "Persian" },
  { code: "he", name: "Hebrew" },
  { code: "el", name: "Greek" },
  { code: "cs", name: "Czech" },
  { code: "ro", name: "Romanian" },
  { code: "hu", name: "Hungarian" },
  { code: "sv", name: "Swedish" },
  { code: "da", name: "Danish" },
  { code: "fi", name: "Finnish" },
  { code: "no", name: "Norwegian" },
  { code: "sw", name: "Swahili" },
];

let cachedLanguageCodeOptions: SearchableSelectOption[] | null = null;

export function getLanguageCodeOptions(): SearchableSelectOption[] {
  if (cachedLanguageCodeOptions) return cachedLanguageCodeOptions;

  cachedLanguageCodeOptions = STANDARD_LANGUAGE_CODES.map(({ code, name }) => ({
    value: code,
    label: `${code} — ${name}`,
    keywords: `${code} ${name}`,
  }));

  return cachedLanguageCodeOptions;
}
