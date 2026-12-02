import Super_Sales from "../config/axiosInstance";
import { toPhotoFormData, unwrap } from "./apiHelpers";
import type { ApiResponse, Photo, PhotoFormValues } from "./types";

const id = (photoId: string) => encodeURIComponent(photoId);

export const photoService = {
  getMyPhotos: async () => unwrap(await Super_Sales.get<ApiResponse<Photo[]>>("/photos")),

  getMyPhoto: async (photoId: string) => unwrap(await Super_Sales.get<ApiResponse<Photo>>(`/photos/${id(photoId)}`)),

  upload: async (values: PhotoFormValues) =>
    unwrap(await Super_Sales.post<ApiResponse<Photo>>("/photos", toPhotoFormData(values))),

  update: async (photoId: string, values: PhotoFormValues) =>
    unwrap(await Super_Sales.put<ApiResponse<Photo>>(`/photos/${id(photoId)}`, toPhotoFormData(values))),

  remove: async (photoId: string) => {
    await Super_Sales.delete(`/photos/${id(photoId)}`);
  },
};
