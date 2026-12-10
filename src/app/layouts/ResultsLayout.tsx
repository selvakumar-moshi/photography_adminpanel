import { Navigate } from "react-router-dom";
import { useAppSelector } from "../hooks";
import { ValidatePermission } from "../../utils/validatePermission";
import { ROUTES } from "../../constants/routes";
import AppLayout from "../../components/layout/AppLayout";
import PublicLayout from "../../components/layout/PublicLayout";

/**
 * Results: inside the app shell for signed-in Admin and Jury, the public shell when signed out.
 * Signed-in contestants are sent to their own landing page: DJMPC 2027 results reach contestants
 * by email and phone, not through the contestant dashboard.
 */
const ResultsLayout = () => {
  const auth = useAppSelector((s) => s.auth);
  if (!ValidatePermission.isAuthenticated(auth)) return <PublicLayout />;
  if (!ValidatePermission.canAccess(ROUTES.results, auth.user)) {
    return <Navigate to={ValidatePermission.getPostLoginLandingPath(auth)} replace />;
  }
  return <AppLayout />;
};

export default ResultsLayout;
