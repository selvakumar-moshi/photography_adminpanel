import Super_Sales from "../config/axiosInstance";
import { cleanParams, unwrap } from "./apiHelpers";
import type {
  AdminPhoto,
  ApiResponse,
  FinalizeSelectionResult,
  PagedResult,
  ReviewPhotoRequest,
  ScreeningFilter,
  ScreeningSummary,
} from "./types";

const id = (v: string) => encodeURIComponent(v);

/** Process Admin photograph screening (/api/process-admin, Process Admin role only). */
export const processAdminService = {
  /** Pending / Selected / Rejected counts within the theme / award / finalized / search filter. */
  getSummary: async (filter: ScreeningFilter) =>
    unwrap(await Super_Sales.get<ApiResponse<ScreeningSummary>>("/process-admin/summary", { params: cleanParams(filter) })),

  getPhotos: async (filter: ScreeningFilter) =>
    unwrap(await Super_Sales.get<ApiResponse<PagedResult<AdminPhoto>>>("/process-admin/photos", { params: cleanParams(filter) })),

  getPhoto: async (photoId: string) =>
    unwrap(await Super_Sales.get<ApiResponse<AdminPhoto>>(`/process-admin/photos/${id(photoId)}`)),

  /** Neighbouring photograph in the same filters; null at either end of the list. */
  getAdjacent: async (photoId: string, direction: "next" | "previous", filter: ScreeningFilter) => {
    const { page: _p, pageSize: _s, ...rest } = filter;
    void _p;
    void _s;
    return unwrap(
      await Super_Sales.get<ApiResponse<AdminPhoto | null>>(`/process-admin/photos/${id(photoId)}/adjacent`, {
        params: cleanParams({ ...rest, direction }),
      })
    );
  },

  /** Select / Reject / back to Pending (until finalized). */
  decide: async (photoId: string, body: ReviewPhotoRequest) =>
    unwrap(await Super_Sales.put<ApiResponse<AdminPhoto>>(`/process-admin/photos/${id(photoId)}/decision`, body)),

  /** Locks every current Selected / Rejected decision; finalized Selected photographs go to the jury. */
  finalizeSelection: async () =>
    unwrap(await Super_Sales.post<ApiResponse<FinalizeSelectionResult>>("/process-admin/finalize-selection")),
};
