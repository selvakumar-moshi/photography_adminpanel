import { createSlice } from "@reduxjs/toolkit";
import { createApiThunk, createCachedApiThunk } from "../createAppAsyncThunk";
import { isLogout } from "../sessionActions";
import { evaluationService } from "../../services/evaluationService";
import type {
  JuryScoreDetail,
  JuryStatus,
  PagedResult,
  PhotoScoreSummary,
  PhotoTheme,
  PublishedResult,
  ScoreFilter,
} from "../../services/types";

interface EvaluationState {
  juries: JuryStatus[];
  scores: PagedResult<JuryScoreDetail> | null;
  rankings: PhotoScoreSummary[];
  publishedResults: PublishedResult[];
  loading: { juries: boolean; scores: boolean; rankings: boolean; results: boolean };
  saving: boolean;
}

const initialState: EvaluationState = {
  juries: [],
  scores: null,
  rankings: [],
  publishedResults: [],
  loading: { juries: false, scores: false, rankings: false, results: false },
  saving: false,
};

export const fetchJuryStatus = createCachedApiThunk("evaluation/juries", () => evaluationService.getJuryStatus());
export const fetchScores = createCachedApiThunk("evaluation/scores", (filter: ScoreFilter) => evaluationService.getScores(filter));
export const fetchRankings = createCachedApiThunk("evaluation/rankings", (theme: PhotoTheme | undefined) =>
  evaluationService.getRankings(theme)
);
export const exportRankings = createApiThunk("evaluation/export", (theme: PhotoTheme | undefined) =>
  evaluationService.exportRankings(theme)
);
export const publishResults = createApiThunk("evaluation/publish", () => evaluationService.publish());
export const unpublishResults = createApiThunk("evaluation/unpublish", () => evaluationService.unpublish());
export const fetchPublishedResults = createCachedApiThunk("evaluation/publicResults", () =>
  evaluationService.getPublishedResults()
);

const evaluationSlice = createSlice({
  name: "evaluation",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchJuryStatus.pending, (s) => {
        s.loading.juries = true;
      })
      .addCase(fetchJuryStatus.fulfilled, (s, a) => {
        s.loading.juries = false;
        s.juries = a.payload;
      })
      .addCase(fetchJuryStatus.rejected, (s) => {
        s.loading.juries = false;
      })
      .addCase(fetchScores.pending, (s) => {
        s.loading.scores = true;
      })
      .addCase(fetchScores.fulfilled, (s, a) => {
        s.loading.scores = false;
        s.scores = a.payload;
      })
      .addCase(fetchScores.rejected, (s) => {
        s.loading.scores = false;
      })
      .addCase(fetchRankings.pending, (s) => {
        s.loading.rankings = true;
      })
      .addCase(fetchRankings.fulfilled, (s, a) => {
        s.loading.rankings = false;
        s.rankings = a.payload;
      })
      .addCase(fetchRankings.rejected, (s) => {
        s.loading.rankings = false;
      })
      .addCase(fetchPublishedResults.pending, (s) => {
        s.loading.results = true;
      })
      .addCase(fetchPublishedResults.fulfilled, (s, a) => {
        s.loading.results = false;
        s.publishedResults = a.payload;
      })
      .addCase(fetchPublishedResults.rejected, (s) => {
        s.loading.results = false;
        s.publishedResults = [];
      })
      .addMatcher(
        (a) => [exportRankings, publishResults, unpublishResults].some((t) => t.pending.match(a)),
        (s) => {
          s.saving = true;
        }
      )
      .addMatcher(
        (a) =>
          [exportRankings, publishResults, unpublishResults].some((t) => t.fulfilled.match(a) || t.rejected.match(a)),
        (s) => {
          s.saving = false;
        }
      )
      .addMatcher(isLogout, () => initialState);
  },
});

export default evaluationSlice.reducer;
