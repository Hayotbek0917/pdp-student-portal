import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "http://127.0.0.1:8000",
        changeOrigin: true,
      },
      "/ws": {
        target: "ws://127.0.0.1:8000",
        ws: true,
        changeOrigin: true,
      },
      "/media": {
        target: "http://127.0.0.1:8000",
        changeOrigin: true,
      },
      "/admin": {
        target: "http://127.0.0.1:8000",
        changeOrigin: true,
      },
    },
  },
  build: {
    target: "esnext",
    cssCodeSplit: true,
    sourcemap: false,
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes("node_modules")) return;
          if (
            id.includes("node_modules/react/") ||
            id.includes("node_modules/react-dom/") ||
            id.includes("node_modules/scheduler/")
          ) {
            return "vendor-react";
          }
          if (id.includes("node_modules/react-router")) {
            return "vendor-router";
          }
          if (id.includes("node_modules/lucide-react/")) {
            return "vendor-icons";
          }
          if (
            id.includes("node_modules/i18next") ||
            id.includes("node_modules/react-i18next")
          ) {
            return "vendor-i18n";
          }
          if (
            id.includes("node_modules/three/") ||
            id.includes("node_modules/@react-three/") ||
            id.includes("node_modules/gsap/") ||
            id.includes("node_modules/three-stdlib/")
          ) {
            return "vendor-three";
          }
          if (
            id.includes("node_modules/framer-motion/") ||
            id.includes("node_modules/motion-dom/") ||
            id.includes("node_modules/motion-utils/") ||
            id.includes("node_modules/swiper/")
          ) {
            return "vendor-motion";
          }
          if (
            id.includes("node_modules/@tanstack/") ||
            id.includes("node_modules/axios/")
          ) {
            return "vendor-data";
          }
          if (
            id.includes("node_modules/zod/") ||
            id.includes("node_modules/yup/")
          ) {
            return "vendor-validation";
          }
          if (
            id.includes("node_modules/date-fns/") ||
            id.includes("node_modules/dayjs/")
          ) {
            return "vendor-date";
          }
          if (id.includes("node_modules/lodash")) {
            return "vendor-lodash";
          }
          return "vendor-utils";
        },
      },
    },
  },
});
