import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  // Relative base so the built app works when opened from any static
  // path or subfolder (GitHub Pages, Netlify subpaths, plain file server).
  base: "./",
  plugins: [react()],
  build: { chunkSizeWarningLimit: 1600 },
});
