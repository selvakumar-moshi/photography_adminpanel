import { createSlice } from "@reduxjs/toolkit";
import { createApiThunk, createCachedApiThunk } from "../createAppAsyncThunk";
import { isLogout } from "../sessionActions";
import { juryService } from "../../services/juryService";
import type { JuryPhoto, JuryPhotoFilter, JuryProgress, PagedResult, SaveScoreRequest } from "../../services/types";

interface JuryState {
  progress: JuryProgress | null;
  photos: PagedResult<JuryPhoto> | null;
  loading: { progress: boolean; photos: boolean };
  saving: boolean;
}

const initialState: JuryState = {
  progress: null,
  photos: null,
  loading: { progress: false, photos: false },
  saving: false,
};

export const fetchJuryProgress = createCachedApiThunk("jury/progress", () => juryService.getProgress());
export const fetchJuryPhotos = createCachedApiThunk("jury/photos", (filter: JuryPhotoFilter) => juryService.getPhotos(filter));
export const saveScore = createApiThunk(
  "jury/saveScore",
  ({ photoId, body }: { photoId: string; body: SaveScoreRequest }) => juryService.saveScore(photoId, body)
);
export const submitFinalEvaluation = createApiThunk("jury/submitFinal", () => juryService.submitFinal());

const jurySlice = createSlice({
  name: "jury",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchJuryProgress.pending, (s) => {
        s.loading.progress = true;
      })
      .addCase(fetchJuryProgress.fulfilled, (s, a) => {
        s.loading.progress = false;
        s.progress = a.payload;
      })
      .addCase(fetchJuryProgress.rejected, (s) => {
        s.loading.progress = false;
      })
      .addCase(fetchJuryPhotos.pending, (s) => {
        s.loading.photos = true;
      })
      .addCase(fetchJuryPhotos.fulfilled, (s, a) => {
        s.loading.photos = false;
        s.photos = a.payload;
      })
      .addCase(fetchJuryPhotos.rejected, (s) => {
        s.loading.photos = false;
      })
      .addCase(saveScore.pending, (s) => {
        s.saving = true;
      })
      .addCase(saveScore.fulfilled, (s, a) => {
        s.saving = false;
        if (s.photos) s.photos.items = s.photos.items.map((p) => (p.photoId === a.payload.photoId ? a.payload : p));
      })
      .addCase(saveScore.rejected, (s) => {
        s.saving = false;
      })
      .addCase(submitFinalEvaluation.pending, (s) => {
        s.saving = true;
      })
      .addCase(submitFinalEvaluation.fulfilled, (s, a) => {
        s.saving = false;
        s.progress = a.payload;
      })
      .addCase(submitFinalEvaluation.rejected, (s) => {
        s.saving = false;
      })
      .addMatcher(isLogout, () => initialState);
  },
});

export default jurySlice.reducer;
