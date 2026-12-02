import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./slices/authSlice";
import profileReducer from "./slices/profileSlice";
import photoReducer from "./slices/photoSlice";
import adminReducer from "./slices/adminSlice";
import evaluationReducer from "./slices/evaluationSlice";
import juryReducer from "./slices/jurySlice";

// configureStore includes redux-thunk middleware by default.
export const store = configureStore({
  reducer: {
    auth: authReducer,
    profile: profileReducer,
    photos: photoReducer,
    admin: adminReducer,
    evaluation: evaluationReducer,
    jury: juryReducer,
  },
  devTools: !import.meta.env.PROD, // no Redux DevTools in production (would expose state)
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
