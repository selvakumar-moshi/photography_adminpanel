import type { AxiosResponse } from "axios";
import type { ApiResponse, PhotoFormValues } from "./types";

/** Unwraps the backend ApiResponse envelope and returns `data`. */
export const unwrap = <T>(response: AxiosResponse<ApiResponse<T>>): T => response.data.data as T;

/** Drops undefined / null / empty-string values so they aren't sent as query params. */
export const cleanParams = <T extends object>(params?: T): Partial<T> | undefined => {
  if (!params) return undefined;
  return Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== "")
  ) as Partial<T>;
};

/** Builds multipart/form-data for photo upload/update (field names match the backend). */
export const toPhotoFormData = (values: PhotoFormValues): FormData => {
  const fd = new FormData();
  fd.append("Theme", values.theme);
  fd.append("Title", values.title.trim());
  fd.append("Description", values.description.trim());
  fd.append("Country", values.country.trim());
  fd.append("Location", values.location.trim());
  fd.append("CameraModel", values.cameraModel.trim());
  fd.append("HasAward", String(values.hasAward));
  if (values.hasAward && values.awardDetails?.trim()) {
    fd.append("AwardDetails", values.awardDetails.trim());
  }
  if (values.image) {
    fd.append("Image", values.image, values.image.name);
  }
  return fd;
};
