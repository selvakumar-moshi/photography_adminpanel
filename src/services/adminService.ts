import Super_Sales from "../config/axiosInstance";
import { cleanParams, unwrap } from "./apiHelpers";
import type {
  AdminDashboard,
  AdminPhoto,
  AdminUser,
  AdminUserDetail,
  ApiResponse,
  BulkSetUserActiveRequest,
  BulkSetUserActiveResult,
  ContestSettings,
  CreateStaffRequest,
  DeletePhotoResult,
  PagedResult,
  FinalPhotograph,
  FinalPhotographQuery,
  ParticipantFilter,
  ParticipantFilterOptions,
  ParticipantList,
  PhotoFilter,
  UpdateContestSettingsRequest,
  UserFilter,
} from "./types";

const id = (v: string) => encodeURIComponent(v);

export const adminService = {
  getDashboard: async () => unwrap(await Super_Sales.get<ApiResponse<AdminDashboard>>("/admin/dashboard")),

  // Participants (registered contestants: view, filter, export)
  getParticipants: async (filter: ParticipantFilter) =>
    unwrap(await Super_Sales.get<ApiResponse<ParticipantList>>("/admin/participants", { params: cleanParams(filter) })),

  getParticipantFilterOptions: async (country?: string) =>
    unwrap(
      await Super_Sales.get<ApiResponse<ParticipantFilterOptions>>("/admin/participants/filter-options", {
        params: cleanParams({ country }),
      })
    ),

  // Photographs Final (finalized Selected photographs, sorted by participant name)
  getFinalPhotographs: async (query: FinalPhotographQuery) =>
    unwrap(
      await Super_Sales.get<ApiResponse<PagedResult<FinalPhotograph>>>("/admin/photographs-final", { params: cleanParams(query) })
    ),

  /** CSV of every final photograph in the page's order, plus the server-suggested file name. */
  exportFinalPhotographs: async () => {
    const response = await Super_Sales.get<Blob>("/admin/photographs-final/export", { responseType: "blob" });
    const disposition = String(response.headers["content-disposition"] ?? "");
    const match = /filename\*?=(?:UTF-8'')?"?([^";]+)"?/i.exec(disposition);
    return { blob: response.data, fileName: match ? decodeURIComponent(match[1]) : "DJMPC_2027_Photographs_Final.csv" };
  },

  /** CSV of every participant matching the filters (paging is ignored), plus the server-suggested file name. */
  exportParticipants: async (filter: ParticipantFilter) => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { page, pageSize, ...filters } = filter;
    const response = await Super_Sales.get<Blob>("/admin/participants/export", {
      params: cleanParams(filters),
      responseType: "blob",
    });
    const disposition = String(response.headers["content-disposition"] ?? "");
    const match = /filename\*?=(?:UTF-8'')?"?([^";]+)"?/i.exec(disposition);
    return { blob: response.data, fileName: match ? decodeURIComponent(match[1]) : "DJMPC_2027_Participants.csv" };
  },

  // Users
  getUsers: async (filter: UserFilter) =>
    unwrap(await Super_Sales.get<ApiResponse<PagedResult<AdminUser>>>("/admin/users", { params: cleanParams(filter) })),

  getUserDetail: async (userId: string) =>
    unwrap(await Super_Sales.get<ApiResponse<AdminUserDetail>>(`/admin/users/${id(userId)}`)),

  setUserActive: async (userId: string, isActive: boolean) => {
    await Super_Sales.patch(`/admin/users/${id(userId)}/active`, { isActive });
  },

  /** Participants tab bulk action (participant accounts only; staff ids are skipped by the server). */
  bulkSetUserActive: async (body: BulkSetUserActiveRequest) =>
    unwrap(await Super_Sales.patch<ApiResponse<BulkSetUserActiveResult>>("/admin/users/active", body)),

  createStaff: async (body: CreateStaffRequest) =>
    unwrap(await Super_Sales.post<ApiResponse<AdminUser>>("/admin/staff", body)),

  // Photos
  getPhotos: async (filter: PhotoFilter) =>
    unwrap(await Super_Sales.get<ApiResponse<PagedResult<AdminPhoto>>>("/admin/photos", { params: cleanParams(filter) })),

  getPhoto: async (photoId: string) =>
    unwrap(await Super_Sales.get<ApiResponse<AdminPhoto>>(`/admin/photos/${id(photoId)}`)),

  /** Permanently deletes one photograph (record, jury scores, image files); the contestant is kept. */
  deletePhoto: async (photoId: string) =>
    unwrap(await Super_Sales.delete<ApiResponse<DeletePhotoResult>>(`/admin/photos/${id(photoId)}`)),

  // Settings / workflow
  getSettings: async () => unwrap(await Super_Sales.get<ApiResponse<ContestSettings>>("/admin/settings")),

  updateSettings: async (body: UpdateContestSettingsRequest) =>
    unwrap(await Super_Sales.put<ApiResponse<ContestSettings>>("/admin/settings", body)),

  openJuryEvaluation: async () =>
    unwrap(await Super_Sales.post<ApiResponse<ContestSettings>>("/admin/open-jury-evaluation")),
};
