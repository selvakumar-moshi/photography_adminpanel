import { STORAGE_KEYS } from "../constants/storage";
import type { UserProfile } from "../services/types";

/** Thin wrapper over sessionStorage for the auth session (token is never logged). */
export const session = {
  getToken: (): string | null => sessionStorage.getItem(STORAGE_KEYS.token),

  getUser: (): UserProfile | null => {
    const raw = sessionStorage.getItem(STORAGE_KEYS.user);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as UserProfile;
    } catch {
      sessionStorage.removeItem(STORAGE_KEYS.user);
      return null;
    }
  },

  getRequiresInitialUpload: (): boolean => sessionStorage.getItem(STORAGE_KEYS.requiresInitialUpload) === "true",

  save: (token: string, user: UserProfile, requiresInitialUpload: boolean) => {
    sessionStorage.setItem(STORAGE_KEYS.token, token);
    sessionStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
    sessionStorage.setItem(STORAGE_KEYS.requiresInitialUpload, String(requiresInitialUpload));
  },

  setUser: (user: UserProfile) => sessionStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user)),

  setRequiresInitialUpload: (value: boolean) =>
    sessionStorage.setItem(STORAGE_KEYS.requiresInitialUpload, String(value)),

  clear: () => {
    sessionStorage.removeItem(STORAGE_KEYS.token);
    sessionStorage.removeItem(STORAGE_KEYS.user);
    sessionStorage.removeItem(STORAGE_KEYS.requiresInitialUpload);
  },
};
