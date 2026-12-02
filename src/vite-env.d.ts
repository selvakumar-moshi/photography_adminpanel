/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Optional absolute API base URL for production builds (must be https). Defaults to same-origin "/api". */
  readonly VITE_API_BASE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
