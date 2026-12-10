import { createSlice } from "@reduxjs/toolkit";
import { createApiThunk, createCachedApiThunk } from "../createAppAsyncThunk";
import { isLogout } from "../sessionActions";
import { adminService } from "../../services/adminService";
import type {
  AdminDashboard,
  AdminPhoto,
  AdminUser,
  AdminUserDetail,
  BulkReviewRequest,
  ContestSettings,
  CreateStaffRequest,
  PagedResult,
  PhotoFilter,
  PhotoTheme,
  ReviewPhotoRequest,
  UpdateContestSettingsRequest,
  UserFilter,
} from "../../services/types";

interface AdminState {
  dashboard: AdminDashboard | null;
  users: PagedResult<AdminUser> | null;
  userDetail: AdminUserDetail | null;
  photos: PagedResult<AdminPhoto> | null;
  settings: ContestSettings | null;
  loading: { dashboard: boolean; users: boolean; userDetail: boolean; photos: boolean; settings: boolean };
  saving: boolean;
}

const initialState: AdminState = {
  dashboard: null,
  users: null,
  userDetail: null,
  photos: null,
  settings: null,
  loading: { dashboard: false, users: false, userDetail: false, photos: false, settings: false },
  saving: false,
};

// ── Thunks ─────────────────────────────────────────────
export const fetchAdminDashboard = createCachedApiThunk("admin/dashboard", () => adminService.getDashboard());
export const fetchUsers = createCachedApiThunk("admin/users", (filter: UserFilter) => adminService.getUsers(filter));
export const fetchUserDetail = createCachedApiThunk("admin/userDetail", (id: string) => adminService.getUserDetail(id));
export const setUserActive = createApiThunk(
  "admin/setUserActive",
  async ({ id, isActive }: { id: string; isActive: boolean }) => {
    await adminService.setUserActive(id, isActive);
    return { id, isActive };
  }
);
export const createStaff = createApiThunk("admin/createStaff", (body: CreateStaffRequest) => adminService.createStaff(body));

export const fetchAdminPhotos = createCachedApiThunk("admin/photos", (filter: PhotoFilter) => adminService.getPhotos(filter));
export const reviewPhoto = createApiThunk(
  "admin/reviewPhoto",
  ({ id, body }: { id: string; body: ReviewPhotoRequest }) => adminService.reviewPhoto(id, body)
);
export const deleteAdminPhoto = createApiThunk("admin/deletePhoto", async (id: string) => {
  await adminService.deletePhoto(id);
  return id;
});
export const bulkReviewPhotos =createApiThunk("admin/bulkReview", (body: BulkReviewRequest) => adminService.bulkReview(body));
export const finalizeSelection = createApiThunk("admin/finalizeSelection", (theme: PhotoTheme | undefined) =>
  adminService.finalizeSelection(theme)
);

export const fetchSettings = createCachedApiThunk("admin/settings", () => adminService.getSettings());
export const updateSettings = createApiThunk("admin/updateSettings", (body: UpdateContestSettingsRequest) =>
  adminService.updateSettings(body)
);
export const openJuryEvaluation = createApiThunk("admin/openJuryEvaluation", () => adminService.openJuryEvaluation());

// ── Slice ──────────────────────────────────────────────
const adminSlice = createSlice({
  name: "admin",
  initialState,
  reducers: {
    clearUserDetail(state) {
      state.userDetail = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAdminDashboard.pending, (s) => {
        s.loading.dashboard = true;
      })
      .addCase(fetchAdminDashboard.fulfilled, (s, a) => {
        s.loading.dashboard = false;
        s.dashboard = a.payload;
        s.settings = a.payload.settings;
      })
      .addCase(fetchAdminDashboard.rejected, (s) => {
        s.loading.dashboard = false;
      })

      .addCase(fetchUsers.pending, (s) => {
        s.loading.users = true;
      })
      .addCase(fetchUsers.fulfilled, (s, a) => {
        s.loading.users = false;
        s.users = a.payload;
      })
      .addCase(fetchUsers.rejected, (s) => {
        s.loading.users = false;
      })

      .addCase(fetchUserDetail.pending, (s) => {
        s.loading.userDetail = true;
      })
      .addCase(fetchUserDetail.fulfilled, (s, a) => {
        s.loading.userDetail = false;
        s.userDetail = a.payload;
      })
      .addCase(fetchUserDetail.rejected, (s) => {
        s.loading.userDetail = false;
      })

      .addCase(setUserActive.fulfilled, (s, a) => {
        const u = s.users?.items.find((x) => x.id === a.payload.id);
        if (u) u.isActive = a.payload.isActive;
        if (s.userDetail?.user.id === a.payload.id) s.userDetail.user.isActive = a.payload.isActive;
      })

      .addCase(fetchAdminPhotos.pending, (s) => {
        s.loading.photos = true;
      })
      .addCase(fetchAdminPhotos.fulfilled, (s, a) => {
        s.loading.photos = false;
        s.photos = a.payload;
      })
      .addCase(fetchAdminPhotos.rejected, (s) => {
        s.loading.photos = false;
      })

      .addCase(reviewPhoto.fulfilled, (s, a) => {
        if (s.photos) s.photos.items = s.photos.items.map((p) => (p.id === a.payload.id ? a.payload : p));
        // The contestant page shows full details even during blind judging; the review response may be the
        // blind version, so only the curation fields are taken from it there.
        if (s.userDetail)
          s.userDetail.photos = s.userDetail.photos.map((p) =>
            p.id === a.payload.id ? { ...p, status: a.payload.status, reviewNotes: a.payload.reviewNotes, reviewedAt: a.payload.reviewedAt } : p
          );
      })
      // Drop the deleted photograph from whatever lists are on screen (pages also refetch afterwards).
      .addCase(deleteAdminPhoto.fulfilled, (s, a) => {
        if (s.photos?.items.some((p) => p.id === a.payload)) {
          s.photos.items = s.photos.items.filter((p) => p.id !== a.payload);
          s.photos.totalCount = Math.max(0, s.photos.totalCount - 1);
        }
        if (s.userDetail && s.userDetail.photos.some((p) => p.id === a.payload)) {
          s.userDetail.photos = s.userDetail.photos.filter((p) => p.id !== a.payload);
          s.userDetail.user.photoCount = Math.max(0, s.userDetail.user.photoCount - 1);
        }
      })

      .addCase(fetchSettings.pending, (s) => {
        s.loading.settings = true;
      })
      .addCase(fetchSettings.fulfilled, (s, a) => {
        s.loading.settings = false;
        s.settings = a.payload;
      })
      .addCase(fetchSettings.rejected, (s) => {
        s.loading.settings = false;
      })
      .addCase(updateSettings.fulfilled, (s, a) => {
        s.settings = a.payload;
      })
      .addCase(openJuryEvaluation.fulfilled, (s, a) => {
        s.settings = a.payload;
      })

      // Generic "saving" flag for all mutations
      .addMatcher(
        (a) =>
          [setUserActive, createStaff, reviewPhoto, deleteAdminPhoto, bulkReviewPhotos, finalizeSelection, updateSettings, openJuryEvaluation].some(
            (t) => t.pending.match(a)
          ),
        (s) => {
          s.saving = true;
        }
      )
      .addMatcher(
        (a) =>
          [setUserActive, createStaff, reviewPhoto, deleteAdminPhoto, bulkReviewPhotos, finalizeSelection, updateSettings, openJuryEvaluation].some(
            (t) => t.fulfilled.match(a) || t.rejected.match(a)
          ),
        (s) => {
          s.saving = false;
        }
      )
      .addMatcher(isLogout, () => initialState);
  },
});

export const { clearUserDetail } = adminSlice.actions;
export default adminSlice.reducer;
