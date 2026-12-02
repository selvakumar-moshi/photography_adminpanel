import { ROUTES } from "../constants/routes";
import type { UserProfile } from "../services/types";

/** Landing page for a signed-in user, based on role and first-upload status. */
export const homePathFor = (user: UserProfile | null, requiresInitialUpload: boolean): string => {
  if (!user) return ROUTES.login;
  switch (user.role) {
    case "Admin":
      return ROUTES.adminDashboard;
    case "Jury":
      return ROUTES.juryDashboard;
    default:
      return requiresInitialUpload ? ROUTES.initialUpload : ROUTES.dashboard;
  }
};
