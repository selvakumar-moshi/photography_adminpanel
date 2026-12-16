/**
 * Shared image rules for every gallery (Admin, Process Admin, Jury):
 * - galleries and tables show the small thumbnail (`thumbnailUrl`), falling back to the full image while a
 *   photograph has no thumbnail yet;
 * - popups / lightboxes open the full-quality judging copy (`imageUrl`);
 * - `preloadImage` warms the browser cache for the photograph the user is most likely to open next.
 */

export interface PhotoImageUrls {
  imageUrl?: string | null;
  thumbnailUrl?: string | null;
}

/** URL for gallery tiles and table thumbnails. */
export const thumbnailSrc = (photo: PhotoImageUrls): string => photo.thumbnailUrl || photo.imageUrl || "";

// Same URL → one request: remember what was already preloaded (bounded, oldest dropped first).
const preloaded = new Set<string>();
const MAX_REMEMBERED = 50;

/** Starts loading a full-size image in the background so it shows at once when opened. */
export const preloadImage = (url?: string | null): void => {
  if (!url || preloaded.has(url)) return;
  preloaded.add(url);
  if (preloaded.size > MAX_REMEMBERED) preloaded.delete(preloaded.values().next().value as string);
  const img = new Image();
  img.decoding = "async";
  img.src = url;
};
