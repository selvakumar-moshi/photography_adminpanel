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

/** A failed request broken down for forms: overall message, field-level errors and HTTP status. */
export interface ApiFailure {
  message: string;
  fieldErrors: { field: string; message: string }[];
  status?: number;
}

/** Like getErrorMessage, but keeps the backend's field-level errors so a form can show them next to each field. */
export const getApiFailure = (error: unknown): ApiFailure => {
  const message = getErrorMessage(error);
  if (axios.isAxiosError<ApiResponse<unknown>>(error) && error.response) {
    const body = error.response.data;
    const fieldErrors =
      body && typeof body === "object" && Array.isArray(body.errors)
        ? body.errors.filter((e) => e?.field && e?.message)
        : [];
    return { message: body?.message || message, fieldErrors, status: error.response.status };
  }
  return { message, fieldErrors: [] };
};

/** Backend field key ("Email", "$.dateOfBirth", "PhotographicHonours[0]") → form field name ("email", "dateOfBirth", …). */
export const toFormFieldName = (field: string) => {
  const key = field.replace(/^\$\./, "").split(/[.[]/)[0];
  return key ? key.charAt(0).toLowerCase() + key.slice(1) : key;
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
