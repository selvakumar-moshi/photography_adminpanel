import { createSlice } from "@reduxjs/toolkit";
import { createApiThunk, createCachedApiThunk } from "../createAppAsyncThunk";
import { isLogout } from "../sessionActions";
import { processAdminService } from "../../services/processAdminService";
import type { AdminPhoto, PagedResult, ReviewPhotoRequest, ScreeningFilter, ScreeningSummary } from "../../services/types";

/** Process Admin screening state. */
interface ScreeningState {
  summary: ScreeningSummary | null;
  photos: PagedResult<AdminPhoto> | null;
  loading: { summary: boolean; photos: boolean };
  saving: boolean;
}

const initialState: ScreeningState = {
  summary: null,
  photos: null,
  loading: { summary: false, photos: false },
  saving: false,
};

export const fetchScreeningSummary = createCachedApiThunk("screening/summary", (filter: ScreeningFilter) =>
  processAdminService.getSummary(filter)
);
export const fetchScreeningPhotos = createCachedApiThunk("screening/photos", (filter: ScreeningFilter) =>
  processAdminService.getPhotos(filter)
);
/** Lightbox Previous / Next. Cached thunk with no reuse window: it is a read, so it must not clear the cache. */
export const fetchAdjacentPhoto = createCachedApiThunk(
  "screening/adjacent",
  ({ photoId, direction, filter }: { photoId: string; direction: "next" | "previous"; filter: ScreeningFilter }) =>
    processAdminService.getAdjacent(photoId, direction, filter),
  0
);
export const decidePhoto = createApiThunk("screening/decide", ({ id, body }: { id: string; body: ReviewPhotoRequest }) =>
  processAdminService.decide(id, body)
);
export const finalizeScreening = createApiThunk("screening/finalize", () => processAdminService.finalizeSelection());

const screeningSlice = createSlice({
  name: "screening",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchScreeningSummary.pending, (s) => {
        s.loading.summary = true;
      })
      .addCase(fetchScreeningSummary.fulfilled, (s, a) => {
        s.loading.summary = false;
        s.summary = a.payload;
      })
      .addCase(fetchScreeningSummary.rejected, (s) => {
        s.loading.summary = false;
      })
      .addCase(fetchScreeningPhotos.pending, (s) => {
        s.loading.photos = true;
      })
      .addCase(fetchScreeningPhotos.fulfilled, (s, a) => {
        s.loading.photos = false;
        s.photos = a.payload;
      })
      .addCase(fetchScreeningPhotos.rejected, (s) => {
        s.loading.photos = false;
      })
      // Update the card in place (it stays where it is until the list is reloaded, so the grid does not jump).
      .addCase(decidePhoto.fulfilled, (s, a) => {
        if (s.photos) s.photos.items = s.photos.items.map((p) => (p.id === a.payload.id ? a.payload : p));
      })
      .addMatcher(
        (a) => [decidePhoto, finalizeScreening].some((t) => t.pending.match(a)),
        (s) => {
          s.saving = true;
        }
      )
      .addMatcher(
        (a) => [decidePhoto, finalizeScreening].some((t) => t.fulfilled.match(a) || t.rejected.match(a)),
        (s) => {
          s.saving = false;
        }
      )
      .addMatcher(isLogout, () => initialState);
  },
});

export default screeningSlice.reducer;
