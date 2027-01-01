import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),

    VitePWA({
      strategies: "injectManifest",
      srcDir: "src",
      filename: "sw.ts",

      registerType: "autoUpdate",

      // Enable PWA during local development
      devOptions: {
        enabled: true,
        type: "module",
      },

      injectManifest: {
        globPatterns: [
          "**/*.{js,css,html,ico,png,svg,webp,woff2}",
        ],
      },

      manifest: {
        id: "/",
        name: "StreakBase",
        short_name: "StreakBase",
        description:
          "Build consistency, track your goals, and make every day count.",
        theme_color: "#09090b",
        background_color: "#09090b",
        display: "standalone",
        orientation: "portrait",
        start_url: "/",
        scope: "/",
        icons: [
          {
            src: "/pwa-192x192.png",
            sizes: "192x192",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "/pwa-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any",
          },
        ],
        related_applications: [
          {
            platform: "webapp",
            url: "https://streak-base-liard.vercel.app/manifest.webmanifest",
          },
        ],
      },
    }),
  ],
});