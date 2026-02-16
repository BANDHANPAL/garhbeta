import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

// https://vitejs.dev/config/
export default defineConfig(() => ({
  server: {
    host: "::",
    port: 8080,
    // Allow Cloudflare Tunnel hostnames (otherwise Vite returns 403 "host not allowed").
    allowedHosts: ["garhbeta.souban.in", "souban.in", "food.souban.in", "ping.souban.in"],
    // Let the app call same-origin `/api/*` while proxying to the local Express backend.
    proxy: {
      "/api": {
        target: "http://127.0.0.1:3001",
        changeOrigin: true,
      },
    },
    hmr: {
      overlay: false,
    },
  },
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
