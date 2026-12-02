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
  label: string;
  value: string; // country name (what the backend stores)
  code: string; // ISO 3166-1 alpha-2
}

export const COUNTRY_OPTIONS: CountryOption[] = getData()
  .map((c) => ({ label: c.name, value: c.name, code: c.code }))
  .sort((a, b) => a.label.localeCompare(b.label));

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
