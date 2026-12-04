import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3040,
    strictPort: true,
  },
  preview: {
    port: 3040,
    strictPort: true,
  },
});
