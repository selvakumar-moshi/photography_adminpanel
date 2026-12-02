import axios from "axios";
import type { ApiResponse } from "../services/types";

/**
 * Turns any thrown error into a user-friendly message.
 * Uses the backend ApiResponse message (and field errors) when available;
 * never exposes raw stack traces or request details to the UI.
 */
export const getErrorMessage = (error: unknown, fallback = "Something went wrong. Please try again."): string => {
  if (axios.isAxiosError<ApiResponse<unknown>>(error)) {
    if (!error.response) {
      return error.code === "ECONNABORTED"
        ? "The request timed out. Please try again."
        : "Unable to reach the server. Check your connection.";
    }

    const body = error.response.data;
    if (body && typeof body === "object" && "message" in body) {
      const fieldErrors = body.errors?.filter((e) => e.message).map((e) => e.message) ?? [];
      if (fieldErrors.length > 0) return fieldErrors.join(" ");
      if (body.message) return body.message;
    }

    if (error.response.status === 429) return "Too many attempts. Please wait a minute and try again.";
    if (error.response.status === 403) return "You don't have permission to do that.";
    if (error.response.status === 413) return "The file is too large.";
  }

  if (typeof error === "string") return error;
  return fallback;
};

/** True when a cached request was skipped (still fresh or already loading) — not an error. */
export const isSkippedRequest = (error: unknown): boolean =>
  typeof error === "object" && error !== null && (error as { name?: unknown }).name === "ConditionError";

/** `.catch(showApiError(message))` — shows the error toast, ignoring skipped (cached) requests. */
export const showApiError =
  (messageApi: { error: (content: string) => unknown }) =>
  (error: unknown): void => {
    if (!isSkippedRequest(error)) messageApi.error(String(error));
  };
