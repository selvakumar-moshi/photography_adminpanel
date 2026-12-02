import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAppSelector } from "../hooks";
import { ValidatePermission } from "../../utils/validatePermission";

/** Guest-only pages (login, register, forgot password): signed-in users go to their landing page. */
const PublicRoute = ({ children }: { children: ReactNode }) => {
  const auth = useAppSelector((s) => s.auth);
  if (ValidatePermission.isAuthenticated(auth)) {
    return <Navigate to={ValidatePermission.getPostLoginLandingPath(auth)} replace />;
  }
  return <>{children}</>;
};

export default PublicRoute;
