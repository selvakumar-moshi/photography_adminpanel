import PrivateRoute from "../router/PrivateRoute";
import AppLayout from "../../components/layout/AppLayout";

/** Signed-in shell: permission check (PrivateRoute) around the top-bar layout and the routed page. */
const LayoutContainer = () => (
  <PrivateRoute>
    <AppLayout />
  </PrivateRoute>
);

export default LayoutContainer;
