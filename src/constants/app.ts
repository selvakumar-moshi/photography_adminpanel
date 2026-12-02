import type { Gender, PhotoStatus, PhotoTheme, UserRole } from "../services/types";

export const APP_NAME = "Photography Contest";
export const APP_TAGLINE = "International Photography Awards";

export const ROLES = {
  User: "User",
  Admin: "Admin",
  Jury: "Jury",
} as const satisfies Record<UserRole, UserRole>;

export const THEMES: PhotoTheme[] = ["Nature", "Wildlife", "AerialView"];

export const THEME_LABELS: Record<PhotoTheme, string> = {
  Nature: "Nature",
  Wildlife: "Wildlife",
  AerialView: "Aerial View",
};

/** Category accent colours (muted, photographic tones). */
export const THEME_COLORS: Record<PhotoTheme, string> = {
  Nature: "#2f7d5b",
  Wildlife: "#b5652b",
  AerialView: "#2f6690",
};

export const THEME_DESCRIPTIONS: Record<PhotoTheme, string> = {
  Nature: "Landscapes, flora and the natural world",
  Wildlife: "Animals in their natural habitat",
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
];


/** Must match backend PhotoUpload settings (MinFileSizeMB / MaxFileSizeMB). */
export const UPLOAD_RULES = {
  minFileSizeMB: 1,
  maxFileSizeMB: 5,
  maxPhotosPerUser: 12,
  acceptedTypes: ["image/jpeg", "image/png", "image/webp"],
  accept: ".jpg,.jpeg,.png,.webp",
} as const;

/** Must match backend validation patterns. */
export const VALIDATION = {
  password: /^(?=.*[A-Za-z])(?=.*\d).{8,64}$/,
  passwordMessage: "8-64 characters with at least one letter and one digit",
  mobile: /^\d{6,15}$/,
  pincode: /^[A-Za-z0-9 -]{3,10}$/,
} as const;

export const DEFAULT_PAGE_SIZE = 20;
