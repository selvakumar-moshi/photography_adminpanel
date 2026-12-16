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
 * - A call that succeeded within `ttlMs` is not sent again, but only while the store still holds
 *   that call's result (each thunk type has one slot in the store: after filter B was loaded,
 *   going back to filter A must fetch A again, not show B).
 * - Any other successful thunk (upload, review, settings, login, logout…) clears the cache,
 *   so data is always refetched after something changed; a call that was already in flight
 *   then no longer counts, because its answer may predate the change.
 * - When calls of one type overlap, only the latest one updates the store (apiCacheMiddleware),
 *   so a slow, older answer cannot overwrite the current filter's data.
 */
const DEFAULT_TTL_MS = 60_000;
const cachedTypes = new Set<string>();
const lastSuccess = new Map<string, number>();
/** Cache generation each in-flight call started in (bumped by every invalidation). */
const inFlight = new Map<string, number>();
let generation = 0;
/** Per thunk type: the key whose result the store holds now. */
const storedKey = new Map<string, string>();
/** Per thunk type: requestId of the latest call sent. */
const latestRequest = new Map<string, string>();

const cacheKey = (type: string, arg: unknown) => `${type}|${arg === undefined ? "" : JSON.stringify(arg)}`;

/** Forget cached results (all, or those whose thunk type starts with `typePrefix`). */
export const invalidateApiCache = (typePrefix?: string) => {
  generation++;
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
    async (arg, { rejectWithValue, requestId }) => {
      const key = cacheKey(type, arg);
      const startedIn = generation;
      inFlight.set(key, startedIn);
      try {
        const result = await request(arg);
        // An answer to a call sent before the latest change is used, but not reused later.
        if (startedIn === generation) lastSuccess.set(key, Date.now());
        if (latestRequest.get(type) === requestId) storedKey.set(type, key);
        return result;
      } catch (e) {
        lastSuccess.delete(key);
        return rejectWithValue(getErrorMessage(e));
      } finally {
        if (inFlight.get(key) === startedIn) inFlight.delete(key);
      }
    },
    {
      condition: (arg) => {
        const key = cacheKey(type, arg);
        if (inFlight.get(key) === generation) return false;
        const at = lastSuccess.get(key);
        return !(at && Date.now() - at < ttlMs && storedKey.get(type) === key);
      },
    }
  );
};

interface ThunkAction {
  type?: unknown;
  meta?: { requestId?: string };
}

/**
 * Clears the request cache whenever a non-cached thunk (a change) succeeds, and drops the answer of
 * a cached call from the store when a newer call of the same type was sent meanwhile.
 */
export const apiCacheMiddleware: Middleware = () => (next) => (action) => {
  const { type, meta } = action as ThunkAction;
  if (typeof type === "string") {
    const slash = type.lastIndexOf("/");
    const thunkType = type.slice(0, slash);
    const phase = type.slice(slash + 1);
    if (cachedTypes.has(thunkType) && meta?.requestId) {
      if (phase === "pending") latestRequest.set(thunkType, meta.requestId);
      else if ((phase === "fulfilled" || phase === "rejected") && latestRequest.get(thunkType) !== meta.requestId) {
        return action; // superseded: the caller's promise still settles, the store keeps the newer data
      }
    } else if (phase === "fulfilled" && !cachedTypes.has(thunkType)) {
      invalidateApiCache();
    }
  }
  return next(action);
};
