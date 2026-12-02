import { createSlice } from "@reduxjs/toolkit";
import { createAppAsyncThunk } from "../createAppAsyncThunk";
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

export const fetchProfile = createAppAsyncThunk("profile/fetch", async (_: void, { rejectWithValue }) => {
  try {
    return await profileService.getProfile();
  } catch (e) {
    return rejectWithValue(getErrorMessage(e));
  }
});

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

export const fetchUserDashboard = createAppAsyncThunk("profile/dashboard", async (_: void, { rejectWithValue }) => {
  try {
    return await profileService.getDashboard();
  } catch (e) {
    return rejectWithValue(getErrorMessage(e));
  }
});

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
