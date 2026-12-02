/* Types mirror the backend DTOs (JSON is camelCase, enums are strings). */

export type UserRole = "User" | "Admin" | "Jury";
export type PhotoTheme = "Nature" | "Wildlife" | "AerialView";
export type PhotoStatus = "Pending" | "Selected" | "Rejected";
export type Gender = "Male" | "Female" | "Other" | "PreferNotToSay";

/** Envelope returned by every endpoint. */
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
  errors?: { field: string; message: string }[];
  statusCode: number;
}

export interface PagedResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}

export interface PagedQuery {
  page?: number;
  pageSize?: number;
}

// ── Auth ───────────────────────────────────────────────

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  fullName: string;
  age: number;
  gender: Gender;
  address: string;
  country: string;
  state: string;
  pincode: string;
  photographyClub?: string;
  isdCode: string;
  mobileNumber: string;
  email: string;
  password: string;
  confirmPassword: string;
  acceptTerms: boolean;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
  confirmNewPassword: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmNewPassword: string;
}

export interface AuthResponse {
  token: string;
  expiresInMinutes: number;
  user: UserProfile;
  requiresInitialPhotoUpload: boolean;
}

// ── Profile ────────────────────────────────────────────

export interface UserProfile {
  id: string;
  fullName: string;
  age?: number | null;
  gender?: Gender | null;
  address?: string | null;
  country?: string | null;
  state?: string | null;
  pincode?: string | null;
  photographyClub?: string | null;
  isdCode?: string | null;
  mobileNumber?: string | null;
  email: string;
  role: UserRole;
  juryNumber?: number | null;
  createdAt: string;
  updatedAt?: string | null;
}

export interface UpdateProfileRequest {
  fullName: string;
  age: number;
  gender: Gender;
  address: string;
  country: string;
  state: string;
  pincode: string;
  photographyClub?: string;
  isdCode: string;
  mobileNumber: string;
}

export interface UserDashboard {
  profile: UserProfile;
  photoCount: number;
  maxPhotos: number;
  remainingUploads: number;
  requiresInitialPhotoUpload: boolean;
  submissionOpen: boolean;
  submissionDeadline?: string | null;
  photos: Photo[];
}

// ── Photos ─────────────────────────────────────────────

export interface Photo {
  id: string;
  theme: PhotoTheme;
  title: string;
  description: string;
  country: string;
  location: string;
  hasAward: boolean;
  awardDetails?: string | null;
  imageUrl: string;
  originalFileName: string;
  fileSizeBytes: number;
  isEditable: boolean;
  createdAt: string;
  updatedAt?: string | null;
}

/** Form values for upload / update. `image` is required for upload, optional for update. */
export interface PhotoFormValues {
  theme: PhotoTheme;
  title: string;
  description: string;
  country: string;
  location: string;
  hasAward: boolean;
  awardDetails?: string;
  image?: File | null;
}

// ── Admin ──────────────────────────────────────────────

export interface AdminUser extends UserProfile {
  isActive: boolean;
  photoCount: number;
  lastLoginAt?: string | null;
  termsAcceptedAt?: string | null;
}

export interface AdminPhoto extends Photo {
  status: PhotoStatus;
  userId: string;
  photographerName: string;
  photographerEmail: string;
  reviewedAt?: string | null;
  reviewNotes?: string | null;
}

export interface AdminUserDetail {
  user: AdminUser;
  photos: AdminPhoto[];
}

export interface UserFilter extends PagedQuery {
  search?: string;
  role?: UserRole;
  isActive?: boolean;
}

export interface PhotoFilter extends PagedQuery {
  theme?: PhotoTheme;
  status?: PhotoStatus;
  search?: string;
  userId?: string;
  country?: string;
  hasAward?: boolean;
}

export interface ReviewPhotoRequest {
  status: PhotoStatus;
  notes?: string;
}

export interface BulkReviewRequest {
  photoIds: string[];
  status: PhotoStatus;
}

export interface BulkReviewResult {
  updated: number;
  notFound: string[];
}

export interface FinalizeSelectionResult {
  theme?: PhotoTheme | null;
  pendingMarkedRejected: number;
}

export interface CreateStaffRequest {
  fullName: string;
  email: string;
  password: string;
  role: "Admin" | "Jury";
  juryNumber?: number;
}

export interface ThemeStats {
  theme: PhotoTheme;
  totalSubmissions: number;
  selected: number;
  rejected: number;
  pending: number;
  selectionLimit?: number | null;
}

export interface ContestSettings {
  submissionOpen: boolean;
  submissionWindowOpenNow: boolean;
  submissionDeadline?: string | null;
  juryEvaluationOpen: boolean;
  juryEvaluationOpenedAt?: string | null;
  resultsPublished: boolean;
  resultsPublishedAt?: string | null;
  maxScore: number;
  winnersPerTheme: number;
  selectionLimits: Partial<Record<PhotoTheme, number>>;
}

export interface UpdateContestSettingsRequest {
  submissionOpen: boolean;
  submissionDeadline?: string | null;
  maxScore: number;
  winnersPerTheme: number;
  selectionLimits?: Partial<Record<PhotoTheme, number>>;
}

export interface AdminDashboard {
  totalParticipants: number;
  totalSubmissions: number;
  totalSelected: number;
  totalRejected: number;
  totalPending: number;
  themes: ThemeStats[];
  settings: ContestSettings;
}

// ── Evaluation (admin) ─────────────────────────────────

export interface JuryScoreDetail {
  scoreId: string;
  photoId: string;
  photoTitle: string;
  theme: PhotoTheme;
  juryNumber: number;
  juryName: string;
  score: number;
  comments?: string | null;
  isFinal: boolean;
  createdAt: string;
  updatedAt?: string | null;
}

export interface ScoreFilter extends PagedQuery {
  theme?: PhotoTheme;
  juryNumber?: number;
}

export interface PhotoScoreSummary {
  rank: number;
  photoId: string;
  title: string;
  theme: PhotoTheme;
  imageUrl: string;
  userId: string;
  photographerName: string;
  photographerEmail: string;
  country: string;
  jury1Score?: number | null;
  jury2Score?: number | null;
  jury3Score?: number | null;
  juryCountScored: number;
  totalScore: number;
  averageScore: number;
  isWinner: boolean;
}

export interface JuryStatus {
  juryNumber: number;
  juryUserId?: string | null;
  juryName?: string | null;
  email?: string | null;
  assigned: boolean;
  scoredCount: number;
  totalToScore: number;
  isFinalSubmitted: boolean;
  finalSubmittedAt?: string | null;
}

// ── Jury ───────────────────────────────────────────────

export interface JuryPhoto {
  photoId: string;
  theme: PhotoTheme;
  title: string;
  description: string;
  country: string;
  location: string;
  hasAward: boolean;
  awardDetails?: string | null;
  imageUrl: string;
  myScore?: number | null;
  myComments?: string | null;
  scoredAt?: string | null;
}

export interface JuryPhotoFilter extends PagedQuery {
  theme?: PhotoTheme;
  scored?: boolean;
}

export interface SaveScoreRequest {
  score: number;
  comments?: string;
}

export interface ThemeProgress {
  theme: PhotoTheme;
  totalPhotos: number;
  scoredPhotos: number;
}

export interface JuryProgress {
  juryNumber: number;
  totalPhotos: number;
  scoredPhotos: number;
  remaining: number;
  maxScore: number;
  evaluationOpen: boolean;
  isFinalSubmitted: boolean;
  finalSubmittedAt?: string | null;
  themes: ThemeProgress[];
}

// ── Public results ─────────────────────────────────────

export interface PublishedResult {
  theme: PhotoTheme;
  rank: number;
  photoTitle: string;
  photographerName: string;
  country: string;
  imageUrl: string;
  totalScore: number;
  averageScore: number;
}
