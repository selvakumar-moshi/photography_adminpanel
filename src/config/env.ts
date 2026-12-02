/**
 * Central place for runtime configuration. No URLs are hard-coded in source.
 *
 * - Dev:  VITE_API_BASE_URL is unset → "/api" (Vite proxies it to API_PROXY_TARGET).
 * - Prod: serve "/api" through your reverse proxy (recommended), or set
 *         VITE_API_BASE_URL in .env.production.local (must be https).
 *
 * Note: anything shipped to the browser can be seen in DevTools. Keeping the URL
 * out of source control and behind a same-origin proxy limits exposure, but real
 * protection comes from the backend's auth, CORS and rate limiting.
 */
const rawBaseUrl = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim();

const apiBaseUrl = rawBaseUrl && rawBaseUrl.length > 0 ? rawBaseUrl.replace(/\/+$/, "") : "/api";

if (import.meta.env.PROD && /^http:\/\//i.test(apiBaseUrl)) {
  // Refuse to send credentials over plain HTTP in production builds.
  throw new Error("VITE_API_BASE_URL must use https in production.");
}

export const env = {
  apiBaseUrl,
  isProduction: import.meta.env.PROD,
  requestTimeoutMs: 60_000,
} as const;
