import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAppSelector } from "../hooks";
import { ROUTES } from "../../constants/routes";
import { ValidatePermission } from "../../utils/validatePermission";

/**
 * Signed-in pages. Checks, in order:
 *  1. signed in → otherwise to login (remembering where they were going)
 *  2. role may open this path → otherwise to their own landing page
 *  3. participants finish the mandatory first upload first
 * Rules live in utils/validatePermission.ts. UX only — the backend enforces every role check.
 */
const PrivateRoute = ({ children }: { children: ReactNode }) => {
  const auth = useAppSelector((s) => s.auth);
  const { pathname } = useLocation();

  if (!ValidatePermission.isAuthenticated(auth)) {
    return <Navigate to={ROUTES.login} replace state={{ from: pathname }} />;
  }
  if (pathname !== "/" && !ValidatePermission.canAccess(pathname, auth.user)) {
    return <Navigate to={ValidatePermission.getPostLoginLandingPath(auth)} replace />;
  }
  if (ValidatePermission.mustCompleteInitialUpload(pathname, auth) && pathname !== "/") {
    return <Navigate to={ROUTES.initialUpload} replace />;
  }
  return <>{children}</>;
};

export default PrivateRoute;
