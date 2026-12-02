import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAppSelector } from "../../app/hooks";
import { ROUTES } from "../../constants/routes";
import { homePathFor } from "../../utils/navigation";
import type { UserRole } from "../../services/types";

interface ProtectedRouteProps {
  /** Roles allowed to see the nested routes. Omit to allow any signed-in user. */
  roles?: UserRole[];
  /** Participant routes that must stay locked until the first photo is uploaded. */
  requireInitialUploadDone?: boolean;
}

/**
 * Client-side route guard for UX only — the backend enforces every role check.
 */
const ProtectedRoute = ({ roles, requireInitialUploadDone = false }: ProtectedRouteProps) => {
  const { token, user, requiresInitialPhotoUpload } = useAppSelector((s) => s.auth);
  const location = useLocation();

  if (!token || !user) {
    return <Navigate to={ROUTES.login} replace state={{ from: location.pathname }} />;
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to={homePathFor(user, requiresInitialPhotoUpload)} replace />;
  }

  if (requireInitialUploadDone && user.role === "User" && requiresInitialPhotoUpload) {
    return <Navigate to={ROUTES.initialUpload} replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
