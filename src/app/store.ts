import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./slices/authSlice";
import profileReducer from "./slices/profileSlice";
import photoReducer from "./slices/photoSlice";
import adminReducer from "./slices/adminSlice";
import screeningReducer from "./slices/screeningSlice";
import evaluationReducer from "./slices/evaluationSlice";
import juryReducer from "./slices/jurySlice";
import uiReducer from "./slices/uiSlice";
import { apiCacheMiddleware } from "./createAppAsyncThunk";

// configureStore includes redux-thunk middleware by default.
export const store = configureStore({
  reducer: {
    auth: authReducer,
    profile: profileReducer,
    photos: photoReducer,
    admin: adminReducer,
    screening: screeningReducer,
    evaluation: evaluationReducer,
    jury: juryReducer,
    ui: uiReducer,
  },
  // Clears the read-request cache after any change succeeds (see createAppAsyncThunk.ts)
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(apiCacheMiddleware),
  devTools: !import.meta.env.PROD, // no Redux DevTools in production (would expose state)
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
