import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";

// https://vite.dev/config/
export default defineConfig({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: "serve",
  },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["pwa-192x192.png", "pwa-512x512.png"],
      workbox: {
        navigateFallbackDenylist: [
          /^\/__/,
          /^https:\/\/docs\.google\.com/,
          /^https:\/\/accounts\.google\.com/,
          /^https:\/\/.*\.firebaseapp\.com/,
          /^https:\/\/.*\.firebasedatabase\.app/,
        ],
      },
      manifest: {
        name: "ExamGuard Web",
        short_name: "ExamGuard",
        description: "Sistem Pengawas Ujian Berbasis Web",
        theme_color: "#fdfbf7",
        background_color: "#fdfbf7",
        display: "standalone",
        start_url: "/",
        icons: [
          {
            src: "pwa-192x192.png",
            sizes: "192x192",
            type: "image/png",
          },
          {
            src: "pwa-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any maskable",
          },
        ],
      },
    }),
  ],
});
