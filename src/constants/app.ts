import type { Gender, PhotoStatus, PhotoTheme, RegistrationGender, Salutation, UserRole } from "../services/types";

export const APP_NAME = "DJ Memorial Photography Contest";
/** Contest season shown on the sign-in screens (fixed, not the current calendar year). */
export const CONTEST_SEASON = 2027;
/** Official DJMPC logo, served from public/ (works under a sub-path deployment too). */
export const LOGO_URL = `${import.meta.env.BASE_URL}djmpc-logo.png`;

export const ROLES = {
  User: "User",
  Admin: "Admin",
  Jury: "Jury",
} as const satisfies Record<UserRole, UserRole>;

/**
 * DJMPC 2027 competition themes, in display order. The values ("Wildlife", "Nature", "AerialView") are what
 * the backend stores in MongoDB and must not change; only the labels people see are the contest names.
 */
export const THEMES: PhotoTheme[] = ["Wildlife", "Nature", "AerialView"];

export const THEME_LABELS: Record<PhotoTheme, string> = {
  Wildlife: "Wild Portraits",
  Nature: "NatureScapes",
  AerialView: "Aerial View",
};

/** "Wild Portraits, NatureScapes and Aerial View" */
export const THEME_LIST_TEXT = `${THEMES.slice(0, -1)
  .map((t) => THEME_LABELS[t])
  .join(", ")} and ${THEME_LABELS[THEMES[THEMES.length - 1]]}`;

/** Category accent colours (muted, photographic tones). */
export const THEME_COLORS: Record<PhotoTheme, string> = {
  Nature: "#2f7d5b",
  Wildlife: "#b5652b",
  AerialView: "#2f6690",
};

export const THEME_DESCRIPTIONS: Record<PhotoTheme, string> = {
  Nature: "Landscapes, seascapes and the natural world",
  Wildlife: "Portraits of animals in their natural habitat",
  AerialView: "The world seen from above",
};

export const STATUS_COLORS: Record<PhotoStatus, string> = {
  Pending: "#8a8577",
  Selected: "#2f7d5b",
  Rejected: "#b42318",
};

export const GENDER_OPTIONS: { label: string; value: Gender }[] = [
  { label: "Male", value: "Male" },
  { label: "Female", value: "Female" },
  { label: "Other", value: "Other" },
  { label: "Prefer not to say", value: "PreferNotToSay" },
  { label: "Non-binary", value: "NonBinary" },
];

/** Contestant registration form rules — must match backend RegistrationRules / RegisterRequest. */
export const REGISTRATION = {
  contestEdition: "DJMPC 2027",
  termsLabel: "I accept the Rules, Terms and Conditions of 16th edition of DJMPC 2027",
  termsMessage: "You must accept the Terms and Conditions.",
  emailExistsMessage: "Email address already exists. Please try another email address.",
  passwordMismatchMessage: "Password do not match.",
  minimumAge: 18,
  salutations: ["Mr.", "Ms.", "Dr.", "Prof."] as Salutation[],
  genders: [
    { label: "Male", value: "Male" },
    { label: "Female", value: "Female" },
    { label: "Non-binary", value: "NonBinary" },
  ] as { label: string; value: RegistrationGender }[],
  photographicHonours: ["AFIP", "EFIP", "FFIP", "AFIAP", "EFIAP", "EFIAP-B", "EFIAP-S", "EFIAP-G"],
  maxHonours: 3,
  max: {
    name: 30,
    photographyClub: 50,
    address: 100,
    city: 50,
    state: 50,
    zipcode: 12,
    email: 254,
    password: 15,
  },
  passwordMinLength: 8,
  /** Letters/digits with optional inner spaces or hyphens, 3–12 characters. */
  zipcode: /^[A-Za-z0-9](?:[A-Za-z0-9 -]{1,10})[A-Za-z0-9]$/,
} as const;


/** Must match backend PhotoUpload settings, ImageFileValidator and PhotoUploadRequest. */
export const UPLOAD_RULES = {
  minFileSizeMB: 1,
  maxFileSizeMB: 5,
  maxPhotosPerUser: 12,
  acceptedTypes: ["image/jpeg"],
  accept: ".jpg,.jpeg,image/jpeg",
  max: { title: 80, location: 80, description: 2000, cameraModel: 100 },
} as const;

/** Must match backend validation patterns. */
export const VALIDATION = {
  password: /^(?=.*[A-Za-z])(?=.*\d).{8,64}$/,
  passwordMessage: "8-64 characters with at least one letter and one digit",
  mobile: /^\d{6,15}$/,
  pincode: /^[A-Za-z0-9 -]{3,10}$/,
} as const;

export const DEFAULT_PAGE_SIZE = 20;
