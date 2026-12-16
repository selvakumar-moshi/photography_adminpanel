export const ROUTES = {
  // Public
  login: "/login",
  register: "/register",
  forgotPassword: "/forgot-password",
  resetPassword: "/reset-password",
  results: "/results",

  // Shared (any signed-in role)
  changePassword: "/change-password",

  // Participant
  initialUpload: "/upload-first-photo",
  dashboard: "/dashboard",
  myPhotos: "/my-photos",
  profile: "/profile",

  // Admin
  adminDashboard: "/admin/dashboard",
  adminParticipants: "/admin/participants",
  adminUsers: "/admin/users",
  adminUserDetail: "/admin/users/:id",
  adminPhotos: "/admin/photos",
  adminPhotographsFinal: "/admin/photographs-final",
  adminEvaluation: "/admin/evaluation",
  adminSettings: "/admin/settings",

  // Process Admin (photograph screening)
  processAdminDashboard: "/process-admin/dashboard",

  // Jury
  juryDashboard: "/jury/dashboard",
  juryEvaluate: "/jury/evaluate",
} as const;

export const adminUserDetailPath = (id: string) => `/admin/users/${encodeURIComponent(id)}`;
