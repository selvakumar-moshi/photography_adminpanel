import { matchPath } from "react-router-dom";
import { store } from "../app/store";
import { ROUTES } from "../constants/routes";
import type { UserProfile, UserRole } from "../services/types";

/** The slice of auth state the permission checks need. */
export interface AuthSnapshot {
  token: string | null;
  user: UserProfile | null;
  requiresInitialPhotoUpload: boolean;
}

/** Current auth state from the store (used when a caller doesn't pass one). */
const currentAuth = (): AuthSnapshot => store.getState().auth;

/** Signed-in Results page: Admin only (not offered to contestants, the Process Admin or the Jury). */
const ADMIN_ONLY_SHARED_ROUTES: string[] = [ROUTES.changePassword, ROUTES.results];

/**
 * Which routes each role may open (patterns, e.g. "/admin/users/:id").
 * UX only — the backend enforces every role check on the API.
 */
const ROUTE_PERMISSIONS: Record<UserRole, string[]> = {
  // No Results page for contestants: DJMPC 2027 results are sent to them by email and phone.
  User: [ROUTES.initialUpload, ROUTES.dashboard, ROUTES.myPhotos, ROUTES.profile, ROUTES.changePassword],
  Admin: [
    ROUTES.adminDashboard,
    ROUTES.adminParticipants,
    ROUTES.adminUsers,
    ROUTES.adminUserDetail,
    ROUTES.adminPhotos,
    ROUTES.adminPhotographsFinal,
    ROUTES.adminEvaluation,
    ROUTES.adminSettings,
    ...ADMIN_ONLY_SHARED_ROUTES,
  ],
  // Screening only: no Results page (an entered /results URL goes back to Screening).
  ProcessAdmin: [ROUTES.processAdminDashboard, ROUTES.changePassword],
  // Scoring only: no Results page (an entered /results URL goes back to the jury Overview).
  Jury: [ROUTES.juryDashboard, ROUTES.juryEvaluate, ROUTES.changePassword],
};

/** Landing page per role (participants go to the first-upload page until they have uploaded). */
const LANDING_BY_ROLE: Record<UserRole, string> = {
  User: ROUTES.dashboard,
  Admin: ROUTES.adminDashboard,
  ProcessAdmin: ROUTES.processAdminDashboard,
  Jury: ROUTES.juryDashboard,
};

const matches = (pattern: string, pathname: string) => !!matchPath({ path: pattern, end: true }, pathname);

/** Accept only in-app relative paths ("/x"), never "//host" or absolute URLs (open-redirect guard). */
const isSafeInternalPath = (path: unknown): path is string =>
  typeof path === "string" && path.startsWith("/") && !path.startsWith("//") && !path.includes("\\");

/**
 * Route permissions in one place. Every method can take the auth state explicitly
 * (components pass the value from useAppSelector so they re-render on change);
 * without it, the current store state is used.
 */
export const ValidatePermission = {
  isAuthenticated(auth: Pick<AuthSnapshot, "token" | "user"> = currentAuth()): boolean {
    return !!auth.token && !!auth.user;
  },

  hasRole(roles: UserRole[], user: UserProfile | null = currentAuth().user): boolean {
    return !!user && roles.includes(user.role);
  },

  /** Can this user open this path? */
  canAccess(pathname: string, user: UserProfile | null = currentAuth().user): boolean {
    if (!user) return false;
    return ROUTE_PERMISSIONS[user.role].some((pattern) => matches(pattern, pathname));
  },

  /** Participants stay on the first-upload page until their first photograph is in. */
  mustCompleteInitialUpload(
    pathname: string,
    auth: Pick<AuthSnapshot, "user" | "requiresInitialPhotoUpload"> = currentAuth()
  ): boolean {
    return (
      auth.user?.role === "User" &&
      auth.requiresInitialPhotoUpload &&
      !matches(ROUTES.initialUpload, pathname) &&
      !matches(ROUTES.changePassword, pathname)
    );
  },

  /** Where a user lands after sign-in (or when they open "/"). */
  getPostLoginLandingPath(auth: Pick<AuthSnapshot, "user" | "requiresInitialPhotoUpload"> = currentAuth()): string {
    const { user, requiresInitialPhotoUpload } = auth;
    if (!user) return ROUTES.login;
    if (user.role === "User" && requiresInitialPhotoUpload) return ROUTES.initialUpload;
    return LANDING_BY_ROLE[user.role];
  },

  /**
   * After login: go back to the page the user originally asked for, but only if it is
   * an internal path they are allowed to open; otherwise use their landing page.
   */
  getRedirectAfterLogin(from: unknown, auth: Pick<AuthSnapshot, "user" | "requiresInitialPhotoUpload"> = currentAuth()): string {
    const landing = ValidatePermission.getPostLoginLandingPath(auth);
    if (!isSafeInternalPath(from)) return landing;
    if (!ValidatePermission.canAccess(from, auth.user)) return landing;
    if (ValidatePermission.mustCompleteInitialUpload(from, auth)) return landing;
    return from;
  },
};
