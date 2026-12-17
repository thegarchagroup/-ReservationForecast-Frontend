import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

// In dev, /api calls go to the FastAPI backend on port 8000.
// VITE_BASE_PATH lets the hub live under a sub-path on the server, e.g. /forecast/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  return {
    base: env.VITE_BASE_PATH || "/",
    plugins: [react()],
    build: { chunkSizeWarningLimit: 1000 },
    server: {
      port: 5173,
      proxy: {
        "/api": "http://localhost:8000",
        "/health": "http://localhost:8000",
      },
    },
  };
});
