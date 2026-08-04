import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

export default defineConfig({
  server: {
    host: "::",
    port: 5173,
    fs: {
      strict: false,
      allow: [
        ".",
        "./client",
        "./node_modules"
      ],
      deny: [".env", ".env.*", "*.{crt,pem}", "**/.git/**"]
    },
  },

  build: {
    outDir: "dist/spa",
  },

  plugins: [react()],

  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./client"),
    },
  },
});
