import fs from "node:fs";
import path from "node:path";
import react from "@vitejs/plugin-react";
import { Plugin } from "vite";
import { VitePWA } from "vite-plugin-pwa";
import { defineConfig } from "vitest/config";

const MIME_TYPES: Record<string, string> = {
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".ttf": "font/ttf",
  ".otf": "font/otf",
};

function excalidrawFontsPlugin(): Plugin {
  const fontsDir = path.resolve(
    "node_modules/@excalidraw/excalidraw/dist/prod/fonts"
  );
  let outDir = "build";
  let base = "/";

  return {
    name: "excalidraw-fonts",
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
      base = config.base;
    },
    configureServer(server) {
      const prefix = `${base}fonts/`;
      server.middlewares.use((req, res, next) => {
        const rawUrl = req.url?.split("?")[0];
        if (!rawUrl || !rawUrl.startsWith(prefix)) {
          return next();
        }
        const relPath = decodeURIComponent(rawUrl.slice(prefix.length));
        const resolved = path.resolve(fontsDir, relPath);
        if (
          !resolved.startsWith(fontsDir + path.sep) ||
          !fs.existsSync(resolved) ||
          !fs.statSync(resolved).isFile()
        ) {
          return next();
        }
        const ext = path.extname(resolved).toLowerCase();
        if (MIME_TYPES[ext]) {
          res.setHeader("Content-Type", MIME_TYPES[ext]);
        }
        fs.createReadStream(resolved).pipe(res);
      });
    },
    writeBundle() {
      if (!fs.existsSync(fontsDir)) return;
      const target = path.join(outDir, "fonts");
      fs.cpSync(fontsDir, target, { recursive: true });
    },
  };
}

export default defineConfig(({ command }) => {
  const base = command === "build" ? "/sketchbook/" : "/";

  return {
    base,
    define: {
      "process.env.IS_PREACT": JSON.stringify("false"),
    },
    build: {
      outDir: "build",
    },
    plugins: [
      react(),
      excalidrawFontsPlugin(),
      VitePWA({
        registerType: "autoUpdate",
        manifest: {
          id: base,
          name: "Excalidraw Sketchbook",
          short_name: "Sketchbook",
          description: "Multi sketch Excalidraw",
          start_url: base,
          scope: base,
          display: "standalone",
          theme_color: "#f7f7f9",
          background_color: "#ffffff",
          icons: [
            {
              src: "favicon.ico",
              sizes: "32x32 24x24 16x16",
              type: "image/x-icon",
            },
            {
              src: "icon-48x48.png",
              sizes: "48x48",
              type: "image/png",
              purpose: "any",
            },
            {
              src: "icon-72x72.png",
              sizes: "72x72",
              type: "image/png",
              purpose: "any",
            },
            {
              src: "icon-96x96.png",
              sizes: "96x96",
              type: "image/png",
              purpose: "any",
            },
            {
              src: "icon-128x128.png",
              sizes: "128x128",
              type: "image/png",
              purpose: "any",
            },
            {
              src: "icon-144x144.png",
              sizes: "144x144",
              type: "image/png",
              purpose: "any",
            },
            {
              src: "icon-152x152.png",
              sizes: "152x152",
              type: "image/png",
              purpose: "any",
            },
            {
              src: "icon-192x192.png",
              sizes: "192x192",
              type: "image/png",
              purpose: "any",
            },
            {
              src: "icon-384x384.png",
              sizes: "384x384",
              type: "image/png",
              purpose: "any",
            },
            {
              src: "icon-512x512.png",
              sizes: "512x512",
              type: "image/png",
              purpose: "any",
            },
          ],
        },
        workbox: {
          cacheId: "sketchbook",
          maximumFileSizeToCacheInBytes: 10 * 1024 * 1024,
          globPatterns: [
            "index.html",
            "manifest.webmanifest",
            "favicon.ico",
            "icon-*.png",
            "assets/index-*.{js,css}",
            "assets/Assistant-*.woff2",
            "fonts/**/*.woff2",
          ],
          globIgnores: ["fonts/Xiaolai/**"],
          runtimeCaching: [
            {
              urlPattern: ({ url }) =>
                url.href.startsWith(
                  new URL(
                    "assets/",
                    (
                      self as unknown as {
                        registration: { scope: string };
                      }
                    ).registration.scope
                  ).href
                ),
              handler: "CacheFirst",
              options: {
                cacheName: "sketchbook-assets",
                expiration: {
                  maxEntries: 120,
                  maxAgeSeconds: 60 * 60 * 24 * 30,
                },
              },
            },
            {
              urlPattern: ({ url }) =>
                url.href.startsWith(
                  new URL(
                    "fonts/",
                    (
                      self as unknown as {
                        registration: { scope: string };
                      }
                    ).registration.scope
                  ).href
                ),
              handler: "CacheFirst",
              options: {
                cacheName: "sketchbook-fonts",
                expiration: {
                  maxEntries: 200,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
              },
            },
          ],
        },
      }),
    ],
    test: {
      environment: "happy-dom",
      setupFiles: "./src/setupTests.ts",
      globals: true,
    },
  };
});
