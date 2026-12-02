import { createSlice } from "@reduxjs/toolkit";
import { createAppAsyncThunk, createCachedApiThunk } from "../createAppAsyncThunk";
import { photoService } from "../../services/photoService";
import { getErrorMessage } from "../../utils/apiError";
import type { Photo, PhotoFormValues } from "../../services/types";
import { isLogout } from "../sessionActions";
import { fetchUserDashboard } from "./profileSlice";

interface PhotoState {
  items: Photo[];
  /** True once the participant's photos have been loaded (from /photos/mine or /dashboard). */
  loaded: boolean;
  loading: boolean;
  saving: boolean;
}

const initialState: PhotoState = { items: [], loaded: false, loading: false, saving: false };

export const fetchMyPhotos = createCachedApiThunk("photos/fetchMine", () => photoService.getMyPhotos());

export const uploadPhoto = createAppAsyncThunk("photos/upload", async (values: PhotoFormValues, { rejectWithValue }) => {
  try {
    return await photoService.upload(values);
  } catch (e) {
    return rejectWithValue(getErrorMessage(e));
  }
});

export const updatePhoto = createAppAsyncThunk(
  "photos/update",
  async ({ id, values }: { id: string; values: PhotoFormValues }, { rejectWithValue }) => {
    try {
      return await photoService.update(id, values);
    } catch (e) {
      return rejectWithValue(getErrorMessage(e));
    }
  }
);

export const deletePhoto = createAppAsyncThunk("photos/delete", async (id: string, { rejectWithValue }) => {
  try {
    await photoService.remove(id);
    return id;
  } catch (e) {
    return rejectWithValue(getErrorMessage(e));
  }
});

const photoSlice = createSlice({
  name: "photos",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    const savingOn = (s: PhotoState) => {
      s.saving = true;
    };
    const savingOff = (s: PhotoState) => {
      s.saving = false;
    };

    builder
      .addCase(fetchMyPhotos.pending, (s) => {
        s.loading = true;
      })
      .addCase(fetchMyPhotos.fulfilled, (s, a) => {
        s.loading = false;
        s.loaded = true;
        s.items = a.payload;
      })
      // The dashboard payload already contains the photos — reuse it instead of a second request.
      .addCase(fetchUserDashboard.fulfilled, (s, a) => {
        s.loaded = true;
        s.items = a.payload.photos;
      })
      .addCase(fetchMyPhotos.rejected, (s) => {
        s.loading = false;
      })
      .addCase(uploadPhoto.pending, savingOn)
      .addCase(uploadPhoto.fulfilled, (s, a) => {
        s.saving = false;
        s.items = [a.payload, ...s.items];
      })
      .addCase(uploadPhoto.rejected, savingOff)
      .addCase(updatePhoto.pending, savingOn)
      .addCase(updatePhoto.fulfilled, (s, a) => {
        s.saving = false;
        s.items = s.items.map((p) => (p.id === a.payload.id ? a.payload : p));
      })
      .addCase(updatePhoto.rejected, savingOff)
      .addCase(deletePhoto.pending, savingOn)
      .addCase(deletePhoto.fulfilled, (s, a) => {
        s.saving = false;
        s.items = s.items.filter((p) => p.id !== a.payload);
      })
      .addCase(deletePhoto.rejected, savingOff)
      .addMatcher(isLogout, () => initialState);
  },
});

export default photoSlice.reducer;
