import { lazy } from "react";
import { matchPath } from "react-router-dom";
import { ROUTES } from "../../constants/routes";

/**
 * One lazy chunk per page. A page's code is downloaded only when its route is opened
 * (or, via prefetchRoute, when the user points at its menu link — just before they click).
 */
const pageLoaders = {
  login: () => import("../../pages/auth/LoginPage"),
  register: () => import("../../pages/auth/RegisterPage"),
  forgotPassword: () => import("../../pages/auth/ForgotPasswordPage"),
  resetPassword: () => import("../../pages/auth/ResetPasswordPage"),
  changePassword: () => import("../../pages/auth/ChangePasswordPage"),

  initialUpload: () => import("../../pages/user/InitialUploadPage"),
  userDashboard: () => import("../../pages/user/UserDashboardPage"),
  myPhotos: () => import("../../pages/user/MyPhotosPage"),
  profile: () => import("../../pages/user/ProfilePage"),

  adminDashboard: () => import("../../pages/admin/AdminDashboardPage"),
  participants: () => import("../../pages/admin/ParticipantsPage"),
  users: () => import("../../pages/admin/UsersPage"),
  userDetail: () => import("../../pages/admin/UserDetailPage"),
  photos: () => import("../../pages/admin/PhotosPage"),
  photographsFinal: () => import("../../pages/admin/PhotographsFinalPage"),
  evaluation: () => import("../../pages/admin/EvaluationPage"),
  settings: () => import("../../pages/admin/SettingsPage"),

  screening: () => import("../../pages/processAdmin/ScreeningPage"),

  juryDashboard: () => import("../../pages/jury/JuryDashboardPage"),
  juryEvaluate: () => import("../../pages/jury/JuryEvaluatePage"),

  results: () => import("../../pages/public/ResultsPage"),
  notFound: () => import("../../pages/public/NotFoundPage"),
} as const;

export const Pages = {
  Login: lazy(pageLoaders.login),
  Register: lazy(pageLoaders.register),
  ForgotPassword: lazy(pageLoaders.forgotPassword),
  ResetPassword: lazy(pageLoaders.resetPassword),
  ChangePassword: lazy(pageLoaders.changePassword),
  InitialUpload: lazy(pageLoaders.initialUpload),
  UserDashboard: lazy(pageLoaders.userDashboard),
  MyPhotos: lazy(pageLoaders.myPhotos),
  Profile: lazy(pageLoaders.profile),
  AdminDashboard: lazy(pageLoaders.adminDashboard),
  Participants: lazy(pageLoaders.participants),
  Users: lazy(pageLoaders.users),
  UserDetail: lazy(pageLoaders.userDetail),
  Photos: lazy(pageLoaders.photos),
  PhotographsFinal: lazy(pageLoaders.photographsFinal),
  Evaluation: lazy(pageLoaders.evaluation),
  Settings: lazy(pageLoaders.settings),
  Screening: lazy(pageLoaders.screening),
  JuryDashboard: lazy(pageLoaders.juryDashboard),
  JuryEvaluate: lazy(pageLoaders.juryEvaluate),
  Results: lazy(pageLoaders.results),
  NotFound: lazy(pageLoaders.notFound),
};

/** Route → its page chunk, for prefetching on menu hover / focus. */
const ROUTE_LOADERS: [string, () => Promise<unknown>][] = [
  [ROUTES.changePassword, pageLoaders.changePassword],
  [ROUTES.dashboard, pageLoaders.userDashboard],
  [ROUTES.myPhotos, pageLoaders.myPhotos],
  [ROUTES.profile, pageLoaders.profile],
  [ROUTES.adminDashboard, pageLoaders.adminDashboard],
  [ROUTES.adminParticipants, pageLoaders.participants],
  [ROUTES.adminUsers, pageLoaders.users],
  [ROUTES.adminUserDetail, pageLoaders.userDetail],
  [ROUTES.adminPhotos, pageLoaders.photos],
  [ROUTES.adminPhotographsFinal, pageLoaders.photographsFinal],
  [ROUTES.adminEvaluation, pageLoaders.evaluation],
  [ROUTES.adminSettings, pageLoaders.settings],
  [ROUTES.processAdminDashboard, pageLoaders.screening],
  [ROUTES.juryDashboard, pageLoaders.juryDashboard],
  [ROUTES.juryEvaluate, pageLoaders.juryEvaluate],
  [ROUTES.results, pageLoaders.results],
];

const prefetched = new Set<string>();

/** Start downloading one route's page chunk (once). Used when the user points at a menu link. */
export const prefetchRoute = (path: string) => {
  const entry = ROUTE_LOADERS.find(([pattern]) => matchPath({ path: pattern, end: true }, path));
  if (!entry || prefetched.has(entry[0])) return;
  prefetched.add(entry[0]);
  entry[1]().catch(() => prefetched.delete(entry[0]));
};
