/* Types mirror the backend DTOs (JSON is camelCase, enums are strings). */

/** ProcessAdmin screens photographs (select / reject / finalize); Admin manages users and photographs. */
export type UserRole = "User" | "Admin" | "ProcessAdmin" | "Jury";
export type PhotoTheme = "Nature" | "Wildlife" | "AerialView";
export type PhotoStatus = "Pending" | "Selected" | "Rejected";
export type Gender = "Male" | "Female" | "Other" | "PreferNotToSay" | "NonBinary";
export type Salutation = "Mr." | "Ms." | "Dr." | "Prof.";
/** Genders offered by the registration form. */
export type RegistrationGender = Extract<Gender, "Male" | "Female" | "NonBinary">;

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

/** Body of POST /auth/register ("Create your Photographer Profile"). */
export interface RegisterRequest {
  // Name and other details
  salutation: Salutation;
  firstName: string;
  middleName?: string;
  lastName: string;
  gender: RegistrationGender;
  dateOfBirth: string; // yyyy-MM-dd
  photographicHonours: string[];
  photographyClub?: string;
  // Address
  address: string;
  city: string;
  state: string;
  zipcode: string;
  country: string; // country-list name
  // Contact
  email: string;
  mobileCountryCode: string; // ISO alpha-2 of the chosen calling code
  isdCode: string; // "+91"
  mobileNumber: string; // digits, without the calling code
  // Password
  password: string;
  confirmPassword: string;
  acceptTerms: boolean;
}

export interface EmailAvailabilityRequest {
  email: string;
}

export interface EmailAvailability {
  available: boolean;
  message?: string | null;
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
  /** Contestants only, e.g. "DJMPC27-00255". */
  contestantNumber?: string | null;
  juryNumber?: number | null;
  createdAt: string;
  updatedAt?: string | null;
  // Registration-form details (absent for older accounts and staff)
  salutation?: string | null;
  firstName?: string | null;
  middleName?: string | null;
  lastName?: string | null;
  dateOfBirth?: string | null;
  photographicHonours?: string[] | null;
  city?: string | null;
  countryCode?: string | null;
  mobileCountryCode?: string | null;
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
  /** New photographs can be uploaded today (registration period open); the 12-photograph limit is checked separately. */
  uploadOpen: boolean;
  /** Existing photographs can be edited or deleted (submission window). */
  submissionOpen: boolean;
  submissionDeadline?: string | null;
  photos: Photo[];
}

// ── Photos ─────────────────────────────────────────────

export interface Photo {
  id: string;
  /** Blind-judging code, e.g. "WL-27-7K4Q9". */
  entryCode?: string | null;
  theme: PhotoTheme;
  title: string;
  description: string;
  country: string;
  location: string;
  /** Missing on photographs uploaded before the field existed. */
  cameraModel?: string | null;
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
  cameraModel: string;
  hasAward: boolean;
  awardDetails?: string;
  image?: File | null;
}

// ── Admin ──────────────────────────────────────────────

export interface AdminUser extends UserProfile {
  /** Contest age: completed years on the edition's age reference date (30 June 2027), as on the Participants page. */
  contestAge?: number | null;
  isActive: boolean;
  photoCount: number;
  lastLoginAt?: string | null;
  termsAcceptedAt?: string | null;
}

/**
 * A photograph as Admin / Process Admin see it. While judging is blind (`identityRevealed` false) only the entry code
 * and the metadata-free judging image are sent; the rest is null until every jury has submitted.
 * The screening fields are sent to the Process Admin only (always null for Admin).
 */
export interface AdminPhoto {
  id: string;
  entryCode?: string | null;
  theme: PhotoTheme;
  hasAward: boolean;
  /** Judging copy (metadata removed); empty while it is still being prepared. Opened in popups only. */
  imageUrl: string;
  /** Small gallery thumbnail; the judging copy while the photograph has no thumbnail yet. */
  thumbnailUrl?: string | null;
  fileSizeBytes: number;
  identityRevealed: boolean;
  // Screening (Process Admin only)
  status?: PhotoStatus | null;
  /** As stored: 1 = Selected, 0 = Rejected, null = Pending. */
  selectionStatus?: 0 | 1 | null;
  selectionFinalized?: boolean | null;
  selectionFinalizedAt?: string | null;
  reviewedAt?: string | null;
  reviewNotes?: string | null;
  // Only after identities are revealed
  title?: string | null;
  description?: string | null;
  country?: string | null;
  location?: string | null;
  cameraModel?: string | null;
  awardDetails?: string | null;
  originalFileName?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  userId?: string | null;
  contestantNumber?: string | null;
  photographerName?: string | null;
  photographerEmail?: string | null;
}

export interface AdminUserDetail {
  user: AdminUser;
  /** All of the contestant's photographs (Admin always sees them, also during blind judging). */
  photos: AdminPhoto[];
  photosHidden: boolean;
}

/** Admin Participants page / CSV export filters (all optional, combinable). Dates are "YYYY-MM-DD". */
export interface ParticipantFilter extends PagedQuery {
  registeredFrom?: string;
  registeredTo?: string;
  country?: string;
  state?: string;
  gender?: RegistrationGender;
  /** Contest age (completed years on the age reference date). */
  age?: number;
}

export interface Participant {
  id: string;
  contestantNumber?: string | null;
  fullName: string;
  country?: string | null;
  state?: string | null;
  /** Address and city. */
  address?: string | null;
  pincode?: string | null;
  email: string;
  isdCode?: string | null;
  mobileNumber?: string | null;
  photographyClub?: string | null;
  gender?: Gender | null;
  dateOfBirth?: string | null;
  /** Contest age: completed years on `ageReferenceDate`. */
  age?: number | null;
  isActive: boolean;
  registeredAt: string;
}

export interface ParticipantList extends PagedResult<Participant> {
  ageReferenceDate: string;
}

export interface ParticipantFilterOptions {
  countries: string[];
  states: string[];
  /** Contest ages present among participants, ascending (Age dropdown). */
  ages: number[];
  ageReferenceDate: string;
}

/** Admin Photographs Final page: paging only (always every finalized Selected photograph). */
export type FinalPhotographQuery = PagedQuery;

/** A finalized Selected photograph (forwarded to the jury) with its contestant. */
export interface FinalPhotograph {
  /** Position in the full list sorted by participant name (continues across pages). */
  serialNumber: number;
  id: string;
  entryCode?: string | null;
  userId: string;
  contestantNumber?: string | null;
  /** Empty if the contestant account no longer exists. */
  fullName: string;
  /** Contestant's country. */
  country?: string | null;
  theme: PhotoTheme;
  themeLabel: string;
  /** Converted image name: the generated entry code, e.g. "AV-27-6TFN6". */
  imageName: string;
  title: string;
  location: string;
  /** Country where the photograph was taken. */
  locationCountry: string;
  description?: string | null;
  hasAward: boolean;
  awardDetails?: string | null;
  cameraModel?: string | null;
}

export interface UserFilter extends PagedQuery {
  search?: string;
  role?: UserRole;
  isActive?: boolean;
}

/** Admin photograph filters: theme and award (no screening status: that is the Process Admin's). */
export interface PhotoFilter extends PagedQuery {
  theme?: PhotoTheme;
  search?: string;
  userId?: string;
  country?: string;
  hasAward?: boolean;
}

export interface BulkSetUserActiveRequest {
  userIds: string[];
  isActive: boolean;
}

export interface BulkSetUserActiveResult {
  updated: number;
  unchanged: number;
  skipped: string[];
}

// ── Process Admin (screening) ──────────────────────────

export interface ScreeningFilter extends PhotoFilter {
  status?: PhotoStatus;
  finalized?: boolean;
}

export interface ScreeningSummary {
  total: number;
  pending: number;
  selected: number;
  rejected: number;
  /** Selected / Rejected decisions not finalized yet. */
  awaitingFinalization: number;
  /** Current selection batch = every photograph not finalized yet (all themes, ignores filters). */
  batchSize: number;
  /** Photographs of the batch still Pending: Finalize Selection is refused until this is 0. */
  batchPending: number;
  /** Finalized Selected: what the jury evaluates. */
  forwardedToJury: number;
  finalizedRejected: number;
  lastFinalizedAt?: string | null;
  /** Select / Reject / Finalize refused: jury evaluation has opened, or the selection period is off / not started / closed. */
  locked: boolean;
  /** Why it is locked (shown to the Process Admin); null when unlocked. */
  lockMessage?: string | null;
  selectionStatus: PhaseWindowStatus;
}

export interface ReviewPhotoRequest {
  status: PhotoStatus;
  notes?: string;
}

export interface FinalizeSelectionResult {
  batchId: string;
  finalizedAt: string;
  selectedFinalized: number;
  rejectedFinalized: number;
  pendingRemaining: number;
}

export interface DeletePhotoResult {
  photoId: string;
  juryScoresDeleted: number;
}

export interface CreateStaffRequest {
  fullName: string;
  email: string;
  password: string;
  role: "Admin" | "ProcessAdmin" | "Jury";
  juryNumber?: number;
}

/** Submissions per category (Admin dashboard; no screening counts). */
export interface ThemeStats {
  theme: PhotoTheme;
  totalSubmissions: number;
  withAward: number;
}

export interface ContestSettings {
  submissionOpen: boolean;
  submissionWindowOpenNow: boolean;
  juryEvaluationOpen: boolean;
  juryEvaluationOpenedAt?: string | null;
  resultsPublished: boolean;
  resultsPublishedAt?: string | null;
  maxScore: number;
  winnersPerTheme: number;
  /** Contestant registration/login period: calendar dates "YYYY-MM-DD", both inclusive; null = no limit. */
  registrationStartDate?: string | null;
  registrationClosingDate?: string | null;
  /** Admin's Open / Closed control for registration and contestant login (Closed overrides the dates). */
  registrationOpen: boolean;
  registrationStatus: RegistrationWindowStatus;
  /** Process Admin photo selection period (switch + inclusive dates). */
  selectionOpen: boolean;
  selectionStartDate?: string | null;
  selectionClosingDate?: string | null;
  selectionStatus: PhaseWindowStatus;
  /** Jury evaluation submission period (Open / Closed control + inclusive dates). */
  jurySubmissionOpen: boolean;
  jurySubmissionStartDate?: string | null;
  jurySubmissionClosingDate?: string | null;
  jurySubmissionStatus: PhaseWindowStatus;
}

/** "Submissions open", the score scale and winners per theme are no longer edited here; the backend keeps their stored values. */
export interface UpdateContestSettingsRequest {
  registrationStartDate: string | null;
  registrationClosingDate: string | null;
  registrationOpen: boolean;
  selectionOpen: boolean;
  selectionStartDate: string | null;
  selectionClosingDate: string | null;
  jurySubmissionOpen: boolean;
  jurySubmissionStartDate: string | null;
  jurySubmissionClosingDate: string | null;
}

/** Disabled = closed by Admin's Open / Closed control, whatever the dates. */
export type RegistrationWindowStatus = "Disabled" | "NotStarted" | "Open" | "Closed";

/** A phase Admin can also switch off: Disabled overrides the dates. */
export type PhaseWindowStatus = "Disabled" | "NotStarted" | "Open" | "Closed";

/** GET /auth/registration-window (public): the period set in Admin → Settings and whether it is open today. */
export interface RegistrationWindow {
  status: RegistrationWindowStatus;
  startDate?: string | null;
  closingDate?: string | null;
  /** "Registration has not started yet." / "Registration is now closed."; null while open. */
  message?: string | null;
}

export interface AdminDashboard {
  totalParticipants: number;
  totalSubmissions: number;
  themes: ThemeStats[];
  settings: ContestSettings;
}

// ── Evaluation (admin) ─────────────────────────────────

export interface JuryScoreDetail {
  scoreId: string;
  photoId: string;
  entryCode?: string | null;
  /** Null while judging is blind. */
  photoTitle?: string | null;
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
  entryCode?: string | null;
  theme: PhotoTheme;
  imageUrl: string;
  /** Small thumbnail for the rankings table (falls back to imageUrl). */
  thumbnailUrl?: string | null;
  /** False until every jury has submitted; the identity fields below are null until then. */
  identityRevealed: boolean;
  title?: string | null;
  userId?: string | null;
  contestantNumber?: string | null;
  photographerName?: string | null;
  photographerEmail?: string | null;
  country?: string | null;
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

/** Blind judging: the jury sees the image and its entry code only. `photoId` equals `entryCode`. */
export interface JuryPhoto {
  photoId: string;
  entryCode: string;
  theme: PhotoTheme;
  /** Full-quality judging copy: the scoring popup only. */
  imageUrl: string;
  /** Small gallery thumbnail (falls back to imageUrl). */
  thumbnailUrl?: string | null;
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
  /** Viewing, scoring and final submission allowed now (jury evaluation opened + submission period on and current). */
  evaluationOpen: boolean;
  /** Why not, when evaluationOpen is false. */
  evaluationMessage?: string | null;
  isFinalSubmitted: boolean;
  finalSubmittedAt?: string | null;
  themes: ThemeProgress[];
}

// ── Public results ─────────────────────────────────────

export interface PublishedResult {
  theme: PhotoTheme;
  rank: number;
  entryCode?: string | null;
  photoTitle: string;
  photographerName: string;
  country: string;
  imageUrl: string;
  totalScore: number;
  averageScore: number;
}
