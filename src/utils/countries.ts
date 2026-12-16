import { getCode, getData, getName } from "country-list";
import { getCountryCallingCode, isSupportedCountry, isValidPhoneNumber, type CountryCode } from "libphonenumber-js/min";
import { getCountryByCode, getPostalLabel, validatePostalCode } from "postal-code-checker";
import { postcodeValidator, postcodeValidatorExistsForCountry } from "postcode-validator";
import { VALIDATION } from "../constants/app";

/**
 * Country helpers for registration / profile / photo forms.
 * The backend stores the country *name* (as before); ISO codes are derived here for validation.
 */

export interface CountryOption {
  /** Name shown in the dropdown (common English short name). */
  label: string;
  value: string; // ISO 3166-1 country name, exactly as before (what the backend validates and stores)
  code: string; // ISO 3166-1 alpha-2
  /** Lower-case, accent-free text the search matches: label, ISO name, code and common alternative names. */
  search: string;
}

/**
 * Readable labels for ISO names written in the formal "(the)" / "(Republic of)" style, which people do not
 * type or look for (e.g. "Korea (the Republic of)", "United States of America (the)", "Viet Nam").
 * Display only: the stored value stays the ISO name, so existing records and backend validation are unchanged.
 */
const DISPLAY_NAMES: Record<string, string> = {
  AE: "United Arab Emirates",
  BN: "Brunei",
  BO: "Bolivia",
  BS: "Bahamas",
  CC: "Cocos (Keeling) Islands",
  CD: "Congo (Democratic Republic of the)",
  CF: "Central African Republic",
  CG: "Congo (Republic of the)",
  CK: "Cook Islands",
  DO: "Dominican Republic",
  FK: "Falkland Islands (Malvinas)",
  FM: "Micronesia (Federated States of)",
  FO: "Faroe Islands",
  GB: "United Kingdom",
  GM: "Gambia",
  IO: "British Indian Ocean Territory",
  IR: "Iran",
  KM: "Comoros",
  KP: "North Korea",
  KR: "South Korea",
  KY: "Cayman Islands",
  LA: "Laos",
  MD: "Moldova",
  MH: "Marshall Islands",
  MP: "Northern Mariana Islands",
  NE: "Niger",
  NL: "Netherlands",
  PH: "Philippines",
  PS: "Palestine",
  RU: "Russia",
  SD: "Sudan",
  SY: "Syria",
  TC: "Turks and Caicos Islands",
  TF: "French Southern Territories",
  TW: "Taiwan",
  TZ: "Tanzania",
  UM: "United States Minor Outlying Islands",
  US: "United States of America",
  VA: "Holy See (Vatican City)",
  VE: "Venezuela",
  VG: "Virgin Islands (British)",
  VI: "Virgin Islands (U.S.)",
  VN: "Vietnam",
};

/** Other names people search for (former or common names, abbreviations). Search only, never shown or stored. */
const ALIASES: Record<string, string[]> = {
  AE: ["UAE", "Emirates"],
  BA: ["Bosnia"],
  CD: ["DRC", "DR Congo", "Zaire", "Congo-Kinshasa"],
  CG: ["Congo-Brazzaville"],
  CI: ["Ivory Coast", "Cote d'Ivoire"],
  CV: ["Cape Verde"],
  CZ: ["Czech Republic"],
  FK: ["Malvinas"],
  GB: ["UK", "Great Britain", "Britain", "England", "Scotland", "Wales", "Northern Ireland"],
  IR: ["Persia"],
  KP: ["Korea", "DPRK"],
  KR: ["Korea", "Republic of Korea"],
  LA: ["Lao"],
  MK: ["Macedonia"],
  MM: ["Burma"],
  NL: ["Holland"],
  PS: ["Palestinian Territories"],
  RU: ["Russian Federation"],
  SZ: ["Swaziland"],
  TL: ["East Timor"],
  TR: ["Turkey"],
  US: ["USA", "US", "America", "United States"],
  VA: ["Vatican"],
  VN: ["Viet Nam"],
};

/** Lower-case and strip accents, so "aland", "curacao", "reunion" and "turkiye" match. */
export const foldForSearch = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

/** Every ISO 3166-1 entry (249, from country-list), alphabetical by the name shown. */
export const COUNTRY_OPTIONS: CountryOption[] = getData()
  .map((c) => {
    const label = DISPLAY_NAMES[c.code] ?? c.name;
    const search = foldForSearch([label, c.name, c.code, ...(ALIASES[c.code] ?? [])].join(" | "));
    return { label, value: c.name, code: c.code, search };
  })
  .sort((a, b) => a.label.localeCompare(b.label));

const OPTION_BY_VALUE = new Map(COUNTRY_OPTIONS.map((o) => [o.value.toLowerCase(), o]));

/** Readable name for a stored ISO country name (e.g. "Korea (the Republic of)" → "South Korea"). */
export const countryDisplayName = (name?: string | null) => (name ? OPTION_BY_VALUE.get(name.toLowerCase())?.label ?? name : name ?? "");

/** ISO alpha-2 code for a stored country name (case-insensitive), if known. */
export const countryCodeOf = (name?: string | null) => (name ? getCode(name.trim()) : undefined);

/** Canonical list name for a stored value (e.g. "india" → "India"); unknown values are returned unchanged. */
export const normalizeCountryName = (name?: string | null) => {
  if (!name) return name ?? undefined;
  const code = countryCodeOf(name);
  return (code && getName(code)) || name;
};

/** "+91" for India, "+1" for the USA … or undefined when the country has no dialling code data. */
export const dialCodeOf = (code?: string) =>
  code && isSupportedCountry(code) ? `+${getCountryCallingCode(code as CountryCode)}` : undefined;

/** Label + example for the country's postal code field ("PIN code" / "ZIP code" / "Postcode" …). */
export const postalInfoOf = (code?: string) => {
  if (!code) return { label: "Postal code", example: undefined as string | undefined, hasRule: false };
  const info = getCountryByCode(code);
  const hasRule = postcodeValidatorExistsForCountry(code) || (!!info && !info.isGenericRegex);
  return {
    label: getPostalLabel(code) || "Postal code",
    example: info?.examplePostalCodes?.[0],
    hasRule,
  };
};

/**
 * Country-specific postal code check:
 * postcode-validator first, postal-code-checker as the fallback for countries it doesn't cover.
 * The backend's own format rule (3–10 letters, digits, spaces or hyphens) always applies too.
 */
export const isValidPostalCode = (code: string | undefined, value: string) => {
  const v = value.trim();
  if (!VALIDATION.pincode.test(v)) return false;
  if (!code) return true;
  if (postcodeValidatorExistsForCountry(code)) return postcodeValidator(v, code);
  const info = getCountryByCode(code);
  if (info && !info.isGenericRegex) return validatePostalCode(code, v);
  return true; // no national format known — backend format check only
};

/** Mobile number check for the selected country (digits only, national format). */
export const isValidMobileFor = (code: string | undefined, digits: string) => {
  if (!VALIDATION.mobile.test(digits)) return false;
  if (!code || !isSupportedCountry(code)) return true;
  return isValidPhoneNumber(digits, code as CountryCode);
};
