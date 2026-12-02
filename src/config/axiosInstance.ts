import axios from "axios";
import { env } from "./env";
import { STORAGE_KEYS } from "../constants/storage";
import { ROUTES } from "../constants/routes";

// Base URL comes from environment config (see src/config/env.ts) — never hard-coded here.
const apiURL = env.apiBaseUrl;

const Super_Sales = axios.create({
  baseURL: apiURL,
  timeout: env.requestTimeoutMs,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor to attach the auth token to every API call
Super_Sales.interceptors.request.use((config) => {
  const token = sessionStorage.getItem(STORAGE_KEYS.token);

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  // FormData uploads: let the browser set multipart/form-data with its boundary
  if (config.data instanceof FormData) {
    config.headers.delete("Content-Type");
  }

  return config;
});

// Auth endpoints legitimately return 401 for wrong credentials — don't redirect for those,
// otherwise the login page reloads and the user never sees the error message.
const AUTH_ENDPOINTS_WITHOUT_REDIRECT = ["/auth/login", "/auth/register", "/auth/forgot-password", "/auth/reset-password"];

// Response interceptor to handle API errors
Super_Sales.interceptors.response.use(
  (response) => response,
  async (error) => {
    const url: string = error.config?.url ?? "";
    const isAuthCall = AUTH_ENDPOINTS_WITHOUT_REDIRECT.some((p) => url.includes(p));

    if (error.response?.status === 401 && !isAuthCall) {
      sessionStorage.removeItem(STORAGE_KEYS.token);
      sessionStorage.removeItem(STORAGE_KEYS.user);
      sessionStorage.removeItem(STORAGE_KEYS.requiresInitialUpload);
      window.location.href = ROUTES.login;
    }

    return Promise.reject(error);
  }
);

export default Super_Sales;
