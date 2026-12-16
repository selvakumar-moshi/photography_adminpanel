import Super_Sales from "../config/axiosInstance";
import { unwrap } from "./apiHelpers";
import type {
  ApiResponse,
  AuthResponse,
  ChangePasswordRequest,
  EmailAvailability,
  EmailAvailabilityRequest,
  ForgotPasswordRequest,
  LoginRequest,
  RegisterRequest,
  RegistrationWindow,
  ResetPasswordRequest,
} from "./types";

export const authService = {
  /** Public: contestant registration/login period set by Admin, and whether it is open today. */
  getRegistrationWindow: async () =>
    unwrap(await Super_Sales.get<ApiResponse<RegistrationWindow>>("/auth/registration-window")),

  login: async (body: LoginRequest) =>
    unwrap(await Super_Sales.post<ApiResponse<AuthResponse>>("/auth/login", body)),

  register: async (body: RegisterRequest) =>
    unwrap(await Super_Sales.post<ApiResponse<AuthResponse>>("/auth/register", body)),

  /** Registration form: is this email still free? (POST so the address is not put in a URL.) */
  checkEmailAvailability: async (body: EmailAvailabilityRequest, signal?: AbortSignal) =>
    unwrap(await Super_Sales.post<ApiResponse<EmailAvailability>>("/auth/email-availability", body, { signal })),

  forgotPassword: async (body: ForgotPasswordRequest) =>
    (await Super_Sales.post<ApiResponse<null>>("/auth/forgot-password", body)).data.message,

  resetPassword: async (body: ResetPasswordRequest) =>
    (await Super_Sales.post<ApiResponse<null>>("/auth/reset-password", body)).data.message,

  changePassword: async (body: ChangePasswordRequest) =>
    (await Super_Sales.post<ApiResponse<null>>("/auth/change-password", body)).data.message,

  logout: async () => {
    await Super_Sales.post("/auth/logout");
  },
};
