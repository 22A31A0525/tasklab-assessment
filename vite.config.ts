import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "path";
import tailwindcss from "@tailwindcss/vite";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      input: {
        // Entry 1: The Popup
        main: resolve(__dirname, "index.html"),
        // Entry 2: The Content Script
        content: resolve(__dirname, "src/content.ts"),
      },
      output: {
        // Force the output filenames to be standard (no hashes)
        entryFileNames: "[name].js",
      },
    },
  },
});
