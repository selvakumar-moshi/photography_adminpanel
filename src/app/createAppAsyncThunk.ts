import { createAsyncThunk } from "@reduxjs/toolkit";
import type { AppDispatch, RootState } from "./store";
import { getErrorMessage } from "../utils/apiError";

/**
 * Pre-typed createAsyncThunk (Redux Thunk under the hood).
 * Every thunk rejects with a user-friendly string message via rejectWithValue.
 */
export const createAppAsyncThunk = createAsyncThunk.withTypes<{
  state: RootState;
  dispatch: AppDispatch;
  rejectValue: string;
}>();

/** Shorthand for a thunk that calls one API function and maps any error to a message. */
export const createApiThunk = <Arg = void, Result = unknown>(type: string, request: (arg: Arg) => Promise<Result>) =>
  createAppAsyncThunk<Result, Arg>(type, async (arg, { rejectWithValue }) => {
    try {
      return await request(arg);
    } catch (e) {
      return rejectWithValue(getErrorMessage(e));
    }
  });
