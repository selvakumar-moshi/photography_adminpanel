import dayjs, { type Dayjs } from "dayjs";
import { getName } from "country-list";
// "mobile" metadata: isValidPhoneNumber() accepts mobile numbers only (same rule as the backend, libphonenumber MOBILE / FIXED_LINE_OR_MOBILE)
import { getCountries, getCountryCallingCode, isValidPhoneNumber, type CountryCode } from "libphonenumber-js/mobile";
import { getCountryByCode, validatePostalCode } from "postal-code-checker";
import { postcodeValidator, postcodeValidatorExistsForCountry } from "postcode-validator";
import { REGISTRATION } from "../constants/app";

/** Helpers for the contestant registration form. Rules mirror the backend RegisterRequest. */

export interface CallingCodeOption {
  value: string; // ISO alpha-2 region
  label: string; // "India (+91)" — searchable
  dial: string; // "+91"
}

const regionNames = typeof Intl !== "undefined" && "DisplayNames" in Intl
  ? new Intl.DisplayNames(["en"], { type: "region" })
  : undefined;

const regionName = (code: string) => getName(code) ?? regionNames?.of(code) ?? code;

/** Every region libphonenumber knows, with its calling code, sorted by name. */
export const CALLING_CODE_OPTIONS: CallingCodeOption[] = getCountries()
  .map((code) => {
    const dial = `+${getCountryCallingCode(code)}`;
    return { value: code, label: `${regionName(code)} (${dial})`, dial };
  })
  .sort((a, b) => a.label.localeCompare(b.label));

const callingCodeByRegion = new Map(CALLING_CODE_OPTIONS.map((o) => [o.value, o.dial]));

/** "+91" for "IN", or undefined. */
export const callingCodeOf = (region?: string | null) => (region ? callingCodeByRegion.get(region.toUpperCase()) : undefined);

/** Valid *mobile* number for the region (digits only, without the calling code). Lengths differ by country. */
export const isValidMobileNumber = (region: string | undefined, digits: string) => {
  if (!region || !/^\d{4,17}$/.test(digits)) return false;
  return isValidPhoneNumber(digits, region as CountryCode);
};

/**
 * Zipcode: the general 3–12 character format (letters, digits, inner spaces/hyphens), plus the
 * country's own format when one is known (postcode-validator, then postal-code-checker).
 */
export const isValidZipcode = (countryCode: string | undefined, value: string) => {
  const v = value.trim();
  if (!REGISTRATION.zipcode.test(v)) return false;
  if (!countryCode) return true;
  if (postcodeValidatorExistsForCountry(countryCode)) return postcodeValidator(v, countryCode);
  const info = getCountryByCode(countryCode);
  if (info && !info.isGenericRegex) return validatePostalCode(countryCode, v);
  return true;
};

/** Same pattern as backend RegistrationRules.Email: local@domain.tld, no spaces, one @. */
export const EMAIL_PATTERN =
  /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$/;

export const normalizeEmail = (email: string) => email.trim().toLowerCase();

/** Latest date of birth that has completed the minimum age today (the server re-checks with its own date). */
export const latestEligibleBirthDate = (today: Dayjs = dayjs()) =>
  today.startOf("day").subtract(REGISTRATION.minimumAge, "year");

/** Problems with a password, phrased to follow "Password must …". Empty when it meets every rule. */
export const passwordProblems = (pwd: string) => {
  const problems: string[] = [];
  if (pwd.length < REGISTRATION.passwordMinLength || pwd.length > REGISTRATION.max.password)
    problems.push(`be ${REGISTRATION.passwordMinLength}–${REGISTRATION.max.password} characters long`);
  if (!/[A-Z]/.test(pwd)) problems.push("contain at least one uppercase letter (A–Z)");
  if (!/\d/.test(pwd)) problems.push("contain at least one number (0–9)");
  if (!/[^A-Za-z0-9\s]/.test(pwd)) problems.push("contain at least one special character (e.g. ! @ # $ %)");
  return problems;
};
