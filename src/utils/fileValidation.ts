import { UPLOAD_RULES } from "../constants/app";

const MB = 1024 * 1024;

/**
 * Client-side pre-check for a better UX. The backend re-validates size, extension
 * and the actual file signature, so this is not a security boundary.
 * Returns an error message, or null when the file is acceptable.
 */
export const validateImageFile = (file: File): string | null => {
  if (!(UPLOAD_RULES.acceptedTypes as readonly string[]).includes(file.type)) {
    return "Only JPG, PNG or WEBP images are allowed.";
  }
  if (file.size < UPLOAD_RULES.minFileSizeMB * MB) {
    return `Image must be at least ${UPLOAD_RULES.minFileSizeMB} MB (selected: ${(file.size / MB).toFixed(2)} MB).`;
  }
  if (file.size > UPLOAD_RULES.maxFileSizeMB * MB) {
    return `Image must be ${UPLOAD_RULES.maxFileSizeMB} MB or smaller (selected: ${(file.size / MB).toFixed(2)} MB).`;
  }
  return null;
};
