import { Suspense } from "react";
import { createBrowserRouter, Navigate, Outlet } from "react-router-dom";
import { useAppSelector } from "../hooks";
import { Pages } from "./routePages";
import LayoutContainer from "../layouts/LayoutContainer";
import ResultsLayout from "../layouts/ResultsLayout";
import PublicRoute from "../router/PublicRoute";
import PrivateRoute from "../router/PrivateRoute";
import AuthLayout from "../../components/layout/AuthLayout";
import FullPageLoader from "../../components/common/FullPageLoader";
import ErrorFallback from "../../components/common/ErrorFallback";
import RegistrationWindowGate from "../../components/auth/RegistrationWindowGate";
import { ValidatePermission } from "../../utils/validatePermission";
import { ROUTES } from "../../constants/routes";

/** After sign-in (or on "/"), send the user to their role's landing page. */
// eslint-disable-next-line react-refresh/only-export-components
function DefaultLandingRedirect() {
  const auth = useAppSelector((s) => s.auth);
  return <Navigate to={ValidatePermission.getPostLoginLandingPath(auth)} replace />;
}

/**
 * Every page is a separate lazy chunk (see routePages.ts): opening /dashboard downloads only
 * the dashboard code, /my-photos only the My Photographs code, and so on.
 * Who may open which route is defined in utils/validatePermission.ts.
 */
const router = createBrowserRouter(
  [
    {
      // Covers pages rendered outside a layout (first upload, 404) while their chunk loads.
      element: (
        <Suspense fallback={<FullPageLoader fullscreen />}>
          <Outlet />
        </Suspense>
      ),
      errorElement: <ErrorFallback />,
      children: [
        // Guest pages
        {
          element: <AuthLayout />,
          errorElement: <ErrorFallback />,
          children: [
            {
              path: ROUTES.login,
              element: (
                <PublicRoute>
                  <Pages.Login />
                </PublicRoute>
              ),
              errorElement: <ErrorFallback />,
            },
            {
              path: ROUTES.register,
              element: (
                <PublicRoute>
                  {/* Only within the registration period set in Admin → Settings */}
                  <RegistrationWindowGate>
                    <Pages.Register />
                  </RegistrationWindowGate>
                </PublicRoute>
              ),
              errorElement: <ErrorFallback />,
            },
            {
              path: ROUTES.forgotPassword,
              element: (
                <PublicRoute>
                  <Pages.ForgotPassword />
                </PublicRoute>
              ),
              errorElement: <ErrorFallback />,
            },
            // Reset link from email works whether or not someone is signed in
            { path: ROUTES.resetPassword, element: <Pages.ResetPassword />, errorElement: <ErrorFallback /> },
          ],
        },

        // Public results (inside the app shell when signed in)
        {
          element: <ResultsLayout />,
          errorElement: <ErrorFallback />,
          children: [{ path: ROUTES.results, element: <Pages.Results />, errorElement: <ErrorFallback /> }],
        },

        // Participant's mandatory first upload — full screen, no navigation
        {
          path: ROUTES.initialUpload,
          element: (
            <PrivateRoute>
              <Pages.InitialUpload />
            </PrivateRoute>
          ),
          errorElement: <ErrorFallback />,
        },

        // Signed-in shell
        {
          path: "/",
          element: <LayoutContainer />,
          errorElement: <ErrorFallback />,
          children: [
            { index: true, element: <DefaultLandingRedirect /> },
            { path: ROUTES.changePassword, element: <Pages.ChangePassword />, errorElement: <ErrorFallback /> },

            // Participant
            { path: ROUTES.dashboard, element: <Pages.UserDashboard />, errorElement: <ErrorFallback /> },
            { path: ROUTES.myPhotos, element: <Pages.MyPhotos />, errorElement: <ErrorFallback /> },
            { path: ROUTES.profile, element: <Pages.Profile />, errorElement: <ErrorFallback /> },

            // Admin
            { path: ROUTES.adminDashboard, element: <Pages.AdminDashboard />, errorElement: <ErrorFallback /> },
            { path: ROUTES.adminParticipants, element: <Pages.Participants />, errorElement: <ErrorFallback /> },
            { path: ROUTES.adminUsers, element: <Pages.Users />, errorElement: <ErrorFallback /> },
            { path: ROUTES.adminUserDetail, element: <Pages.UserDetail />, errorElement: <ErrorFallback /> },
            { path: ROUTES.adminPhotos, element: <Pages.Photos />, errorElement: <ErrorFallback /> },
            { path: ROUTES.adminPhotographsFinal, element: <Pages.PhotographsFinal />, errorElement: <ErrorFallback /> },
            { path: ROUTES.adminEvaluation, element: <Pages.Evaluation />, errorElement: <ErrorFallback /> },
            { path: ROUTES.adminSettings, element: <Pages.Settings />, errorElement: <ErrorFallback /> },

            // Process Admin
            { path: ROUTES.processAdminDashboard, element: <Pages.Screening />, errorElement: <ErrorFallback /> },

            // Jury
            { path: ROUTES.juryDashboard, element: <Pages.JuryDashboard />, errorElement: <ErrorFallback /> },
            { path: ROUTES.juryEvaluate, element: <Pages.JuryEvaluate />, errorElement: <ErrorFallback /> },
          ],
        },

        { path: "*", element: <Pages.NotFound /> },
      ],
    },
  ],
  {
    // Follows Vite's `base` (e.g. when hosted under a sub-path); "/" by default.
    basename: import.meta.env.BASE_URL,
  }
);

export default router;
