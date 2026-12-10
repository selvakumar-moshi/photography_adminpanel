import { UPLOAD_RULES } from "../constants/app";

const MB = 1024 * 1024;

export const FORMAT_MESSAGE = "Only JPG / JPEG photographs are allowed.";

/** True when the file really is a JPEG: its first bytes are the JPEG signature FF D8 FF (name and type are not trusted). */
const hasJpegSignature = async (file: File): Promise<boolean> => {
  const head = new Uint8Array(await file.slice(0, 3).arrayBuffer());
  return head.length === 3 && head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
};

/** True when the browser can decode the file as an image (catches corrupt files). Any pixel size is fine. */
const canDecode = (file: File): Promise<boolean> =>
  new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      resolve(img.naturalWidth > 0 && img.naturalHeight > 0);
      URL.revokeObjectURL(url);
    };
    img.onerror = () => {
      resolve(false);
      URL.revokeObjectURL(url);
    };
    img.src = url;
  });

/**
 * Client-side check of the DJMPC 2027 photograph rules, for a quick message before uploading:
 * JPG / JPEG only and 1–5 MB. Any dimensions, orientation and aspect ratio are accepted.
 * The backend re-checks the file content and size, so this is not a security boundary.
 * Resolves to an error message, or null when the file is acceptable.
 */
export const validateImageFile = async (file: File): Promise<string | null> => {
  const extensionOk = /\.(jpe?g)$/i.test(file.name);
  const typeOk = !file.type || (UPLOAD_RULES.acceptedTypes as readonly string[]).includes(file.type);
  if (!extensionOk || !typeOk) return FORMAT_MESSAGE;

  if (file.size < UPLOAD_RULES.minFileSizeMB * MB) {
    return `The photograph must be at least ${UPLOAD_RULES.minFileSizeMB} MB (this file is ${(file.size / MB).toFixed(2)} MB).`;
  }
  if (file.size > UPLOAD_RULES.maxFileSizeMB * MB) {
    return `The photograph must be ${UPLOAD_RULES.maxFileSizeMB} MB or smaller (this file is ${(file.size / MB).toFixed(2)} MB).`;
  }

  if (!(await hasJpegSignature(file))) return FORMAT_MESSAGE;

  if (!(await canDecode(file))) return "This file could not be read as a JPG / JPEG photograph.";
  return null;
};
