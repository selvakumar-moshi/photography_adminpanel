import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { createAppAsyncThunk } from "../createAppAsyncThunk";
import { authService } from "../../services/authService";
import { getApiFailure, getErrorMessage, type ApiFailure } from "../../utils/apiError";
import { session } from "../../utils/session";
import type {
  AuthResponse,
  ChangePasswordRequest,
  ForgotPasswordRequest,
  LoginRequest,
  RegisterRequest,
  ResetPasswordRequest,
  UserProfile,
} from "../../services/types";
import { uploadPhoto } from "./photoSlice";
import { updateProfile } from "./profileSlice";

interface AuthState {
  user: UserProfile | null;
  token: string | null;
  requiresInitialPhotoUpload: boolean;
  loading: boolean;
}

const initialState: AuthState = {
  user: session.getUser(),
  token: session.getToken(),
  requiresInitialPhotoUpload: session.getRequiresInitialUpload(),
  loading: false,
};

const persist = (res: AuthResponse) => {
  session.save(res.token, res.user, res.requiresInitialPhotoUpload);
  return res;
};

export const login = createAppAsyncThunk("auth/login", async (body: LoginRequest, { rejectWithValue }) => {
  try {
    return persist(await authService.login(body));
  } catch (e) {
    return rejectWithValue(getErrorMessage(e));
  }
});

/** Rejects with an ApiFailure (not just a message) so the registration form can show server errors per field. */
export const register = createAsyncThunk<AuthResponse, RegisterRequest, { rejectValue: ApiFailure }>(
  "auth/register",
  async (body, { rejectWithValue }) => {
    try {
      return persist(await authService.register(body));
    } catch (e) {
      return rejectWithValue(getApiFailure(e));
    }
  }
);

export const forgotPassword = createAppAsyncThunk(
  "auth/forgotPassword",
  async (body: ForgotPasswordRequest, { rejectWithValue }) => {
    try {
      return await authService.forgotPassword(body);
    } catch (e) {
      return rejectWithValue(getErrorMessage(e));
    }
  }
);

export const resetPassword = createAppAsyncThunk(
  "auth/resetPassword",
  async (body: ResetPasswordRequest, { rejectWithValue }) => {
    try {
      return await authService.resetPassword(body);
    } catch (e) {
      return rejectWithValue(getErrorMessage(e));
    }
  }
);

export const changePassword = createAppAsyncThunk(
  "auth/changePassword",
  async (body: ChangePasswordRequest, { rejectWithValue }) => {
    try {
      return await authService.changePassword(body);
    } catch (e) {
      return rejectWithValue(getErrorMessage(e));
    }
  }
);

/**
 * Always clears the local session, even if the API call fails.
 * `{ localOnly: true }` skips the server call: used after a password change, when the server has
 * already ended the session (calling it with the old token would just be rejected).
 */
export const logout = createAppAsyncThunk("auth/logout", async (options: { localOnly?: boolean } | void) => {
  try {
    if (!options?.localOnly) await authService.logout();
  } catch {
    /* token may already be expired — ignore */
  } finally {
    session.clear();
  }
});

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    sessionCleared(state) {
      session.clear();
      state.user = null;
      state.token = null;
      state.requiresInitialPhotoUpload = false;
    },
    userUpdated(state, action: PayloadAction<UserProfile>) {
      state.user = action.payload;
      session.setUser(action.payload);
    },
  },
  extraReducers: (builder) => {
    const pending = (state: AuthState) => {
      state.loading = true;
    };
    const fulfilled = (state: AuthState, action: PayloadAction<AuthResponse>) => {
      state.loading = false;
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.requiresInitialPhotoUpload = action.payload.requiresInitialPhotoUpload;
    };
    const rejected = (state: AuthState) => {
      state.loading = false;
    };

    builder
      .addCase(login.pending, pending)
      .addCase(login.fulfilled, fulfilled)
      .addCase(login.rejected, rejected)
      .addCase(register.pending, pending)
      .addCase(register.fulfilled, fulfilled)
      .addCase(register.rejected, rejected)
      .addCase(logout.fulfilled, (state) => {
        state.user = null;
        state.token = null;
        state.requiresInitialPhotoUpload = false;
      })
      // First photo uploaded → unlock the dashboard
      .addCase(uploadPhoto.fulfilled, (state) => {
        if (state.requiresInitialPhotoUpload) {
          state.requiresInitialPhotoUpload = false;
          session.setRequiresInitialUpload(false);
        }
      })
      // Keep header name in sync after profile edit
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.user = action.payload;
        session.setUser(action.payload);
      });
  },
});

export const { sessionCleared, userUpdated } = authSlice.actions;
export default authSlice.reducer;
