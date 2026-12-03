import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";
import solid from "vite-plugin-solid";
import tailwindcss from "@tailwindcss/vite";
import dts from "vite-plugin-dts";

/** ESM secure replacement of __dirname. */
const root = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig({
  plugins: [
    solid(),
    tailwindcss(),
    dts({
      include: ["src"],
      exclude: ["src/**/*.test.tsx", "src/**/*.test.ts", "src/test/**"],
      tsconfigPath: fileURLToPath(new URL("./tsconfig.json", import.meta.url)),
    }),
  ],
  resolve: {
    alias: {
      "~": fileURLToPath(new URL("src", import.meta.url)),
    },
  },
  build: {
    target: "es2022",
    sourcemap: true,
    cssCodeSplit: false,
    lib: {
      entry: fileURLToPath(new URL("src/index.ts", import.meta.url)),
      formats: ["es"],
      fileName: () => "index.js",
      cssFileName: "stele-ui",
    },
    rollupOptions: {
      // Everything that’s not the source of a whale is external: you can’t duplicate it in a gang.
      external: [
        "solid-js",
        "solid-js/web",
        "solid-js/store",
        /^@kobalte\//,
        /^@corvu\//,
        /^@floating-ui\//,
        /^@tanstack\//,
        /^@internationalized\//,
        "lucide-solid",
        "clsx",
        "tailwind-merge",
        "class-variance-authority",
        "embla-carousel-solid",
        "embla-carousel",
      ],
    },
  },
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    include: ["src/**/*.test.{ts,tsx}"],
    css: false,
    server: {
      deps: {
        inline: [/solid-js/, /@kobalte\/core/],
      },
    },
  },
});
