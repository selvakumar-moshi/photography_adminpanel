import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { useAppSelector } from "./hooks";
import AppLayout from "../components/layout/AppLayout";
import AuthLayout from "../components/layout/AuthLayout";
import PublicLayout from "../components/layout/PublicLayout";
import GuestRoute from "../components/guards/GuestRoute";
import ProtectedRoute from "../components/guards/ProtectedRoute";
import FullPageLoader from "../components/common/FullPageLoader";
import { ROUTES } from "../constants/routes";
import { homePathFor } from "../utils/navigation";

// Pages are code-split so each role only downloads what it uses.
const LoginPage = lazy(() => import("../pages/auth/LoginPage"));
const RegisterPage = lazy(() => import("../pages/auth/RegisterPage"));
const ForgotPasswordPage = lazy(() => import("../pages/auth/ForgotPasswordPage"));
const ResetPasswordPage = lazy(() => import("../pages/auth/ResetPasswordPage"));
const ChangePasswordPage = lazy(() => import("../pages/auth/ChangePasswordPage"));

const InitialUploadPage = lazy(() => import("../pages/user/InitialUploadPage"));
const UserDashboardPage = lazy(() => import("../pages/user/UserDashboardPage"));
const MyPhotosPage = lazy(() => import("../pages/user/MyPhotosPage"));
const ProfilePage = lazy(() => import("../pages/user/ProfilePage"));

const AdminDashboardPage = lazy(() => import("../pages/admin/AdminDashboardPage"));
const UsersPage = lazy(() => import("../pages/admin/UsersPage"));
const UserDetailPage = lazy(() => import("../pages/admin/UserDetailPage"));
const PhotosPage = lazy(() => import("../pages/admin/PhotosPage"));
const EvaluationPage = lazy(() => import("../pages/admin/EvaluationPage"));
const SettingsPage = lazy(() => import("../pages/admin/SettingsPage"));

const JuryDashboardPage = lazy(() => import("../pages/jury/JuryDashboardPage"));
const JuryEvaluatePage = lazy(() => import("../pages/jury/JuryEvaluatePage"));

const ResultsPage = lazy(() => import("../pages/public/ResultsPage"));
const NotFoundPage = lazy(() => import("../pages/public/NotFoundPage"));

const AppRoutes = () => {
  const { token, user, requiresInitialPhotoUpload } = useAppSelector((s) => s.auth);
  const signedIn = !!token && !!user;

  return (
    <Suspense fallback={<FullPageLoader />}>
      <Routes>
        <Route path="/" element={<Navigate to={homePathFor(user, requiresInitialPhotoUpload)} replace />} />

        {/* Guest-only */}
        <Route element={<GuestRoute />}>
          <Route element={<AuthLayout />}>
            <Route path={ROUTES.login} element={<LoginPage />} />
            <Route path={ROUTES.register} element={<RegisterPage />} />
            <Route path={ROUTES.forgotPassword} element={<ForgotPasswordPage />} />
          </Route>
        </Route>
        <Route element={<AuthLayout />}>
          <Route path={ROUTES.resetPassword} element={<ResetPasswordPage />} />
        </Route>

        {/* Public results — inside the app shell when signed in */}
        <Route element={signedIn ? <AppLayout /> : <PublicLayout />}>
          <Route path={ROUTES.results} element={<ResultsPage />} />
        </Route>

        {/* Participant: mandatory first upload (no sidebar) */}
        <Route element={<ProtectedRoute roles={["User"]} />}>
          <Route path={ROUTES.initialUpload} element={<InitialUploadPage />} />
        </Route>

        {/* Signed-in shell */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path={ROUTES.changePassword} element={<ChangePasswordPage />} />

            <Route element={<ProtectedRoute roles={["User"]} requireInitialUploadDone />}>
              <Route path={ROUTES.dashboard} element={<UserDashboardPage />} />
              <Route path={ROUTES.myPhotos} element={<MyPhotosPage />} />
              <Route path={ROUTES.profile} element={<ProfilePage />} />
            </Route>

            <Route element={<ProtectedRoute roles={["Admin"]} />}>
              <Route path={ROUTES.adminDashboard} element={<AdminDashboardPage />} />
              <Route path={ROUTES.adminUsers} element={<UsersPage />} />
              <Route path={ROUTES.adminUserDetail} element={<UserDetailPage />} />
              <Route path={ROUTES.adminPhotos} element={<PhotosPage />} />
              <Route path={ROUTES.adminEvaluation} element={<EvaluationPage />} />
              <Route path={ROUTES.adminSettings} element={<SettingsPage />} />
            </Route>

            <Route element={<ProtectedRoute roles={["Jury"]} />}>
              <Route path={ROUTES.juryDashboard} element={<JuryDashboardPage />} />
              <Route path={ROUTES.juryEvaluate} element={<JuryEvaluatePage />} />
            </Route>
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
};

export default AppRoutes;
