import dayjs from "dayjs";
import { THEME_LABELS } from "../constants/app";
import type { PhotoTheme } from "../services/types";

export const formatDate = (value?: string | null) => (value ? dayjs(value).format("DD MMM YYYY") : "—");

export const formatDateTime = (value?: string | null) => (value ? dayjs(value).format("DD MMM YYYY, hh:mm A") : "—");

export const formatFileSize = (bytes?: number | null) => {
  if (!bytes) return "—";
  const mb = bytes / (1024 * 1024);
  return mb >= 1 ? `${mb.toFixed(2)} MB` : `${(bytes / 1024).toFixed(0)} KB`;
};

export const formatScore = (value?: number | null) => (value === null || value === undefined ? "—" : Number(value).toFixed(2));

export const themeLabel = (theme: PhotoTheme) => THEME_LABELS[theme] ?? theme;
