import Super_Sales from "../config/axiosInstance";
import { unwrap } from "./apiHelpers";
import type { ApiResponse, UpdateProfileRequest, UserDashboard, UserProfile } from "./types";

export const profileService = {
  getProfile: async () => unwrap(await Super_Sales.get<ApiResponse<UserProfile>>("/profile")),

  updateProfile: async (body: UpdateProfileRequest) =>
    unwrap(await Super_Sales.put<ApiResponse<UserProfile>>("/profile", body)),

  getDashboard: async () => unwrap(await Super_Sales.get<ApiResponse<UserDashboard>>("/profile/dashboard")),
};
