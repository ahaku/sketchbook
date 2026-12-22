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

export default defineConfig(({ command }) => ({
  base: command === "build" ? "/sketchbook/" : "/",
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
      manifest: false,
      workbox: {
        maximumFileSizeToCacheInBytes: 10 * 1024 * 1024,
        globPatterns: ["**/*.{js,css,html,ico,png,svg,woff2,json}"],
        globIgnores: ["fonts/Xiaolai/**"],
      },
    }),
  ],
  test: {
    environment: "happy-dom",
    setupFiles: "./src/setupTests.ts",
    globals: true,
  },
}));
