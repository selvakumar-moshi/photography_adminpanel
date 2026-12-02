import Super_Sales from "../config/axiosInstance";
import { cleanParams, unwrap } from "./apiHelpers";
import type {
  ApiResponse,
  ContestSettings,
  JuryScoreDetail,
  JuryStatus,
  PagedResult,
  PhotoScoreSummary,
  PhotoTheme,
  PublishedResult,
  ScoreFilter,
} from "./types";

export const evaluationService = {
  getJuryStatus: async () => unwrap(await Super_Sales.get<ApiResponse<JuryStatus[]>>("/admin/evaluation/juries")),

  getScores: async (filter: ScoreFilter) =>
    unwrap(
      await Super_Sales.get<ApiResponse<PagedResult<JuryScoreDetail>>>("/admin/evaluation/scores", {
        params: cleanParams(filter),
      })
    ),

  getRankings: async (theme?: PhotoTheme) =>
    unwrap(
      await Super_Sales.get<ApiResponse<PhotoScoreSummary[]>>("/admin/evaluation/rankings", {
        params: cleanParams({ theme }),
      })
    ),

  /** Returns the CSV file as a Blob plus the server-suggested file name. */
  exportRankings: async (theme?: PhotoTheme) => {
    const response = await Super_Sales.get<Blob>("/admin/evaluation/export", {
      params: cleanParams({ theme }),
      responseType: "blob",
    });
    const disposition = String(response.headers["content-disposition"] ?? "");
    const match = /filename\*?=(?:UTF-8'')?"?([^";]+)"?/i.exec(disposition);
    return { blob: response.data, fileName: match ? decodeURIComponent(match[1]) : "evaluation-report.csv" };
  },

  publish: async () => unwrap(await Super_Sales.post<ApiResponse<ContestSettings>>("/admin/evaluation/publish")),

  unpublish: async () => unwrap(await Super_Sales.post<ApiResponse<ContestSettings>>("/admin/evaluation/unpublish")),

  /** Public endpoint — no token needed. */
  getPublishedResults: async () => unwrap(await Super_Sales.get<ApiResponse<PublishedResult[]>>("/results")),
};
