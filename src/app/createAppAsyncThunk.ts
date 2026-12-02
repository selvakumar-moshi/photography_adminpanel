import { createAsyncThunk, type Middleware } from "@reduxjs/toolkit";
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

/* ── Request cache for read-only API calls ─────────────────────────────────
 * - A call already in flight is not sent again (StrictMode, two pages asking at once).
 * - A call that succeeded within `ttlMs` is not sent again; the page shows the store data.
 * - Any other successful thunk (upload, review, settings, login, logout…) clears the cache,
 *   so data is always refetched after something changed.
 */
const DEFAULT_TTL_MS = 60_000;
const cachedTypes = new Set<string>();
const lastSuccess = new Map<string, number>();
const inFlight = new Set<string>();

const cacheKey = (type: string, arg: unknown) => `${type}|${arg === undefined ? "" : JSON.stringify(arg)}`;

/** Forget cached results (all, or those whose thunk type starts with `typePrefix`). */
export const invalidateApiCache = (typePrefix?: string) => {
  if (!typePrefix) {
    lastSuccess.clear();
    return;
  }
  for (const key of [...lastSuccess.keys()]) if (key.startsWith(typePrefix)) lastSuccess.delete(key);
};

/** Like createApiThunk, but skips duplicate and recently-made requests (see above). */
export const createCachedApiThunk = <Arg = void, Result = unknown>(
  type: string,
  request: (arg: Arg) => Promise<Result>,
  ttlMs = DEFAULT_TTL_MS
) => {
  cachedTypes.add(type);
  return createAppAsyncThunk<Result, Arg>(
    type,
    async (arg, { rejectWithValue }) => {
      const key = cacheKey(type, arg);
      inFlight.add(key);
      try {
        const result = await request(arg);
        lastSuccess.set(key, Date.now());
        return result;
      } catch (e) {
        lastSuccess.delete(key);
        return rejectWithValue(getErrorMessage(e));
      } finally {
        inFlight.delete(key);
      }
    },
    {
      condition: (arg) => {
        const key = cacheKey(type, arg);
        if (inFlight.has(key)) return false;
        const at = lastSuccess.get(key);
        return !(at && Date.now() - at < ttlMs);
      },
    }
  );
};

/** Clears the request cache whenever a non-cached thunk (a change) succeeds. */
export const apiCacheMiddleware: Middleware = () => (next) => (action) => {
  const type = (action as { type?: unknown }).type;
  if (typeof type === "string" && type.endsWith("/fulfilled")) {
    const thunkType = type.slice(0, -"/fulfilled".length);
    if (!cachedTypes.has(thunkType)) invalidateApiCache();
  }
  return next(action);
};
