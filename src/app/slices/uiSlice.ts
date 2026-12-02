import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type ThemeMode = "light" | "dark";

const STORAGE_KEY = "ui.themeMode";

/** Saved choice → OS preference → light. Storage access is guarded (private mode, blocked storage). */
const initialMode = (): ThemeMode => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    /* storage unavailable */
  }
  return typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
};

export const persistThemeMode = (mode: ThemeMode) => {
  try {
    localStorage.setItem(STORAGE_KEY, mode);
  } catch {
    /* storage unavailable — keep in memory only */
  }
};

interface UiState {
  themeMode: ThemeMode;
}

const initialState: UiState = { themeMode: initialMode() };

const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    setThemeMode: (s, a: PayloadAction<ThemeMode>) => {
      s.themeMode = a.payload;
    },
    toggleThemeMode: (s) => {
      s.themeMode = s.themeMode === "dark" ? "light" : "dark";
    },
  },
});

export const { setThemeMode, toggleThemeMode } = uiSlice.actions;
export default uiSlice.reducer;
