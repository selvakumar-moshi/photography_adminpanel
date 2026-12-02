import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Loads ALL env vars (no prefix filter) for use in this Node-side config only.
  // Only variables prefixed with VITE_ are ever exposed to browser code.
  const env = loadEnv(mode, process.cwd(), "");
  const proxyTarget = env.API_PROXY_TARGET;

  return {
    plugins: [react()],
    server: {
      port: 5173,
      // If 5173 is busy (another project), Vite moves to the next free port (5174, 5175, ...).
      strictPort: false,
      // Browser calls same-origin "/api"; the backend address stays server-side.
      proxy: proxyTarget
        ? {
            "/api": {
              target: proxyTarget,
              changeOrigin: true,
              secure: true,
            },
          }
        : undefined,
    },
    build: {
      sourcemap: false, // don't ship source maps to production
    },
  };
});
