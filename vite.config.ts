import path from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// GitHub Pages: must be the same as the repo name (e.g. repo `todoist-ui` → `/todoist-ui/`).
const GH_PAGES_BASE = "/todoist-ui/";

export default defineConfig(({ mode }) => ({
  base: mode === "gh-pages" ? GH_PAGES_BASE : "/",
  plugins: [react()],
  server: {
    proxy: {
      "/api": {
        target: "http://localhost:3001",
        changeOrigin: true,
      },
      "/uploads": {
        target: "http://localhost:3001",
        changeOrigin: true,
      },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      "~": path.resolve(__dirname, "./src"),
    },
  },
}));
