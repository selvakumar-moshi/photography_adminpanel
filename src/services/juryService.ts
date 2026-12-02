import Super_Sales from "../config/axiosInstance";
import { cleanParams, unwrap } from "./apiHelpers";
import type { ApiResponse, JuryPhoto, JuryPhotoFilter, JuryProgress, PagedResult, SaveScoreRequest } from "./types";

const id = (v: string) => encodeURIComponent(v);

export const juryService = {
  getProgress: async () => unwrap(await Super_Sales.get<ApiResponse<JuryProgress>>("/jury/progress")),

  getPhotos: async (filter: JuryPhotoFilter) =>
    unwrap(await Super_Sales.get<ApiResponse<PagedResult<JuryPhoto>>>("/jury/photos", { params: cleanParams(filter) })),

  getPhoto: async (photoId: string) => unwrap(await Super_Sales.get<ApiResponse<JuryPhoto>>(`/jury/photos/${id(photoId)}`)),

  saveScore: async (photoId: string, body: SaveScoreRequest) =>
    unwrap(await Super_Sales.put<ApiResponse<JuryPhoto>>(`/jury/photos/${id(photoId)}/score`, body)),

  submitFinal: async () => unwrap(await Super_Sales.post<ApiResponse<JuryProgress>>("/jury/submit-final")),
};
