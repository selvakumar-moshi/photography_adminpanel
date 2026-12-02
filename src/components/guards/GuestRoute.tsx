import { Navigate, Outlet } from "react-router-dom";
import { useAppSelector } from "../../app/hooks";
import { homePathFor } from "../../utils/navigation";

/** Login / register pages: redirect away if already signed in. */
const GuestRoute = () => {
  const { token, user, requiresInitialPhotoUpload } = useAppSelector((s) => s.auth);
  if (token && user) return <Navigate to={homePathFor(user, requiresInitialPhotoUpload)} replace />;
  return <Outlet />;
};

export default GuestRoute;
