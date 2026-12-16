import { createSlice } from "@reduxjs/toolkit";
import { createAppAsyncThunk, createCachedApiThunk } from "../createAppAsyncThunk";
import { profileService } from "../../services/profileService";
import { getErrorMessage } from "../../utils/apiError";
import type { UpdateProfileRequest, UserDashboard, UserProfile } from "../../services/types";
import { isLogout } from "../sessionActions";

interface ProfileState {
  profile: UserProfile | null;
  dashboard: UserDashboard | null;
  loading: boolean;
  saving: boolean;
}

const initialState: ProfileState = { profile: null, dashboard: null, loading: false, saving: false };

export const fetchProfile = createCachedApiThunk("profile/fetch", () => profileService.getProfile());

export const updateProfile = createAppAsyncThunk(
  "profile/update",
  async (body: UpdateProfileRequest, { rejectWithValue }) => {
    try {
      return await profileService.updateProfile(body);
    } catch (e) {
      return rejectWithValue(getErrorMessage(e));
    }
  }
);

/** Also fills the photo list (photoSlice listens for it), so participant pages need just this one call. */
export const fetchUserDashboard = createCachedApiThunk("profile/dashboard", () => profileService.getDashboard());

const profileSlice = createSlice({
  name: "profile",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProfile.pending, (s) => {
        s.loading = true;
      })
      .addCase(fetchProfile.fulfilled, (s, a) => {
        s.loading = false;
        s.profile = a.payload;
      })
      .addCase(fetchProfile.rejected, (s) => {
        s.loading = false;
      })
      .addCase(updateProfile.pending, (s) => {
        s.saving = true;
      })
      .addCase(updateProfile.fulfilled, (s, a) => {
        s.saving = false;
        s.profile = a.payload;
      })
      .addCase(updateProfile.rejected, (s) => {
        s.saving = false;
      })
      .addCase(fetchUserDashboard.pending, (s) => {
        s.loading = true;
      })
      .addCase(fetchUserDashboard.fulfilled, (s, a) => {
        s.loading = false;
        s.dashboard = a.payload;
        s.profile = a.payload.profile;
      })
      .addCase(fetchUserDashboard.rejected, (s) => {
        s.loading = false;
      })
      .addMatcher(isLogout, () => initialState);
  },
});

export default profileSlice.reducer;
