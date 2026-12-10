import Super_Sales from "../config/axiosInstance";
import { cleanParams, unwrap } from "./apiHelpers";
import type {
  AdminDashboard,
  AdminPhoto,
  AdminUser,
  AdminUserDetail,
  ApiResponse,
  BulkReviewRequest,
  BulkReviewResult,
  ContestSettings,
  CreateStaffRequest,
  DeletePhotoResult,
  FinalizeSelectionResult,
  PagedResult,
  PhotoFilter,
  PhotoTheme,
  ReviewPhotoRequest,
  UpdateContestSettingsRequest,
  UserFilter,
} from "./types";

const id = (v: string) => encodeURIComponent(v);

export const adminService = {
  getDashboard: async () => unwrap(await Super_Sales.get<ApiResponse<AdminDashboard>>("/admin/dashboard")),

  // Users
  getUsers: async (filter: UserFilter) =>
    unwrap(await Super_Sales.get<ApiResponse<PagedResult<AdminUser>>>("/admin/users", { params: cleanParams(filter) })),

  getUserDetail: async (userId: string) =>
    unwrap(await Super_Sales.get<ApiResponse<AdminUserDetail>>(`/admin/users/${id(userId)}`)),

  setUserActive: async (userId: string, isActive: boolean) => {
    await Super_Sales.patch(`/admin/users/${id(userId)}/active`, { isActive });
  },

  createStaff: async (body: CreateStaffRequest) =>
    unwrap(await Super_Sales.post<ApiResponse<AdminUser>>("/admin/staff", body)),

  // Photos
  getPhotos: async (filter: PhotoFilter) =>
    unwrap(await Super_Sales.get<ApiResponse<PagedResult<AdminPhoto>>>("/admin/photos", { params: cleanParams(filter) })),

  getPhoto: async (photoId: string) =>
    unwrap(await Super_Sales.get<ApiResponse<AdminPhoto>>(`/admin/photos/${id(photoId)}`)),

  reviewPhoto: async (photoId: string, body: ReviewPhotoRequest) =>
    unwrap(await Super_Sales.put<ApiResponse<AdminPhoto>>(`/admin/photos/${id(photoId)}/review`, body)),

  /** Permanently deletes one photograph (record, jury scores, image files); the contestant is kept. */
  deletePhoto: async (photoId: string) =>
    unwrap(await Super_Sales.delete<ApiResponse<DeletePhotoResult>>(`/admin/photos/${id(photoId)}`)),

  bulkReview: async (body: BulkReviewRequest) =>
    unwrap(await Super_Sales.put<ApiResponse<BulkReviewResult>>("/admin/photos/review", body)),

  finalizeSelection: async (theme?: PhotoTheme) =>
    unwrap(
      await Super_Sales.post<ApiResponse<FinalizeSelectionResult>>("/admin/photos/finalize-selection", null, {
        params: cleanParams({ theme }),
      })
    ),

  // Settings / workflow
  getSettings: async () => unwrap(await Super_Sales.get<ApiResponse<ContestSettings>>("/admin/settings")),

  updateSettings: async (body: UpdateContestSettingsRequest) =>
    unwrap(await Super_Sales.put<ApiResponse<ContestSettings>>("/admin/settings", body)),

  openJuryEvaluation: async () =>
    unwrap(await Super_Sales.post<ApiResponse<ContestSettings>>("/admin/open-jury-evaluation")),
};
