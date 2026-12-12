import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// vite.config.ts
const proxyConfig = {
  "/hh-api": {
    target: "https://api.hh.ru", // ✅ изменено на api.hh.ru
    changeOrigin: true,
    rewrite: (path: string) => path.replace(/^\/hh-api/, ""),
    headers: {
      "User-Agent": "PDP-Student-Portal/1.0 (azizbek.karimov@pdp.uz)",
      "HH-User-Agent": "PDP-Student-Portal/1.0 (azizbek.karimov@pdp.uz)",
    },
  },
};

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: proxyConfig,
  },
  preview: {
    proxy: proxyConfig,
  },
  build: {
    target: "esnext",
    cssCodeSplit: true,
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules")) {
            if (id.includes("lucide-react")) return "vendor-icons";
            if (id.includes("react-router")) return "vendor-router";
            if (id.includes("react") || id.includes("react-dom"))
              return "vendor-react";
            return "vendor-utils";
          }
        },
      },
    },
  },
});
