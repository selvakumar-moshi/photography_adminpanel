import { createSlice } from "@reduxjs/toolkit";
import { createApiThunk, createCachedApiThunk } from "../createAppAsyncThunk";
import { isLogout } from "../sessionActions";
import { adminService } from "../../services/adminService";
import type {
  AdminDashboard,
  AdminPhoto,
  AdminUser,
  AdminUserDetail,
  BulkSetUserActiveRequest,
  ContestSettings,
  CreateStaffRequest,
  FinalPhotograph,
  FinalPhotographQuery,
  PagedResult,
  ParticipantFilter,
  ParticipantFilterOptions,
  ParticipantList,
  PhotoFilter,
  UpdateContestSettingsRequest,
  UserFilter,
} from "../../services/types";

interface AdminState {
  dashboard: AdminDashboard | null;
  users: PagedResult<AdminUser> | null;
  participants: ParticipantList | null;
  participantOptions: ParticipantFilterOptions | null;
  finalPhotographs: PagedResult<FinalPhotograph> | null;
  userDetail: AdminUserDetail | null;
  photos: PagedResult<AdminPhoto> | null;
  settings: ContestSettings | null;
  loading: {
    dashboard: boolean;
    users: boolean;
    participants: boolean;
    finalPhotographs: boolean;
    userDetail: boolean;
    photos: boolean;
    settings: boolean;
  };
  saving: boolean;
}

const initialState: AdminState = {
  dashboard: null,
  users: null,
  participants: null,
  participantOptions: null,
  finalPhotographs: null,
  userDetail: null,
  photos: null,
  settings: null,
  loading: { dashboard: false, users: false, participants: false, finalPhotographs: false, userDetail: false, photos: false, settings: false },
  saving: false,
};

// ── Thunks ─────────────────────────────────────────────
export const fetchAdminDashboard = createCachedApiThunk("admin/dashboard", () => adminService.getDashboard());
export const fetchUsers = createCachedApiThunk("admin/users", (filter: UserFilter) => adminService.getUsers(filter));
export const fetchParticipants = createCachedApiThunk("admin/participants", (filter: ParticipantFilter) =>
  adminService.getParticipants(filter)
);
export const fetchParticipantOptions = createCachedApiThunk("admin/participantOptions", (country: string | undefined) =>
  adminService.getParticipantFilterOptions(country)
);
export const exportParticipants = createApiThunk("admin/exportParticipants", (filter: ParticipantFilter) =>
  adminService.exportParticipants(filter)
);
export const fetchFinalPhotographs = createCachedApiThunk("admin/finalPhotographs", (query: FinalPhotographQuery) =>
  adminService.getFinalPhotographs(query)
);
export const exportFinalPhotographs = createApiThunk("admin/exportFinalPhotographs", () => adminService.exportFinalPhotographs());
export const fetchUserDetail = createCachedApiThunk("admin/userDetail", (id: string) => adminService.getUserDetail(id));
export const setUserActive = createApiThunk(
  "admin/setUserActive",
  async ({ id, isActive }: { id: string; isActive: boolean }) => {
    await adminService.setUserActive(id, isActive);
    return { id, isActive };
  }
);
export const bulkSetUserActive = createApiThunk("admin/bulkSetUserActive", (body: BulkSetUserActiveRequest) =>
  adminService.bulkSetUserActive(body)
);
export const createStaff = createApiThunk("admin/createStaff", (body: CreateStaffRequest) => adminService.createStaff(body));

export const fetchAdminPhotos = createCachedApiThunk("admin/photos", (filter: PhotoFilter) => adminService.getPhotos(filter));
export const deleteAdminPhoto = createApiThunk("admin/deletePhoto", async (id: string) => {
  await adminService.deletePhoto(id);
  return id;
});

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

      .addCase(fetchParticipants.pending, (s) => {
        s.loading.participants = true;
      })
      .addCase(fetchParticipants.fulfilled, (s, a) => {
        s.loading.participants = false;
        s.participants = a.payload;
      })
      .addCase(fetchParticipants.rejected, (s) => {
        s.loading.participants = false;
      })
      .addCase(fetchFinalPhotographs.pending, (s) => {
        s.loading.finalPhotographs = true;
      })
      .addCase(fetchFinalPhotographs.fulfilled, (s, a) => {
        s.loading.finalPhotographs = false;
        s.finalPhotographs = a.payload;
      })
      .addCase(fetchFinalPhotographs.rejected, (s) => {
        s.loading.finalPhotographs = false;
      })
      .addCase(fetchParticipantOptions.fulfilled, (s, a) => {
        s.participantOptions = a.payload;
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
          [setUserActive, bulkSetUserActive, createStaff, deleteAdminPhoto, updateSettings, openJuryEvaluation].some(
            (t) => t.pending.match(a)
          ),
        (s) => {
          s.saving = true;
        }
      )
      .addMatcher(
        (a) =>
          [setUserActive, bulkSetUserActive, createStaff, deleteAdminPhoto, updateSettings, openJuryEvaluation].some(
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
