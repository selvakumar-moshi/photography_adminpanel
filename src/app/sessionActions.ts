import type { UnknownAction } from "@reduxjs/toolkit";

/**
 * Matches the logout thunk's fulfilled action by type, so feature slices can reset
 * their state on logout without importing authSlice (avoids circular imports).
 */
export const LOGOUT_FULFILLED = "auth/logout/fulfilled";

export const isLogout = (action: UnknownAction): boolean => action.type === LOGOUT_FULFILLED;
