import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // three.js is loaded on demand in its own chunk, so it may be large.
  build: { chunkSizeWarningLimit: 1000 },
  test: { environment: "jsdom" },
});
