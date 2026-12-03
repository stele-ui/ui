// @ts-check
import { existsSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import solid from "@astrojs/solid-js";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

import { kitDeps } from "./plugins/kit-deps";
import { mdxContent } from "./plugins/mdx-content";

/* ────────────────────────────────────────────────────────────────────────────
   STELE UI — DOKY CONFIGHT

   Doc’s collecting from whale’s alias `@stele-ui/ui` leads to
   `packages/stele-ui/src/index.ts`, so `pnpm build` Dock libraries are not
   The component’s been corrected on the site
   `stele-kit`, but he was replacing missing exports with plugs -- that is,
   The green building of the dock stopped being proof that there was a component.
   Components collected, plugs removed with plaguin.

   The address of the publication is taken from the environment so that the same assembly is fit and
   for GitHub Pages, and for own hosting:

     DOCS_SITE=https://stele-ui.github.io  DOCS_BASE=/stele-ui  pnpm build:docs
     DOCS_SITE=https://docs.stele-ui.dev DOCS_BASE=/           pnpm build:docs
   ──────────────────────────────────────────────────────────────────────────── */

const SITE = process.env.DOCS_SITE ?? "https://stele-ui.github.io";
const BASE = process.env.DOCS_BASE ?? "/stele-ui";

/**
 * Normalize `base`: Astro is waiting either `/`, either `/prefix` No tail slash.
 *
 * @param {string} value
 * @returns {string}
 */
const normalizeBase = (value) => {
  const trimmed = value.trim();
  if (!trimmed || trimmed === "/") return "/";
  return `/${trimmed.replace(/^\/+|\/+$/g, "")}`;
};

const KIT_PACKAGE = fileURLToPath(new URL("../../packages/stele-ui/package.json", import.meta.url));
const PUBLIC_DIR = fileURLToPath(new URL("./public", import.meta.url));
const normalizedBase = normalizeBase(BASE);

/**
 * B `astro build` Astro is transmitting `base` in Vite, and `vite:css` He’s the one who’s copying
 * `url("/fonts/...")` for files from `public/` in `url("/stele-ui/fonts/...")`.
 * B `astro dev` Astro leaves `viteConfig.base === "/"`, a `baseMiddleware`
 * Rejects requests to `public/` without a Prefix `base`Plagin finishes `base`
 * to existing files `public/` CSS during `dev`.
 *
 * @param {string} base
 * @returns {import("vite").Plugin}
 */
function devPublicCssBase(base) {
  return {
    name: "stele-dev-public-css-base",
    apply: "serve",
    transform(code, id) {
      if (base === "/" || !/\.css(?:$|\?)/.test(id) || /[?&]raw\b/.test(id)) return null;
      let changed = false;
      const next = code.replace(
        /url\(\s*(['"]?)(\/[^'")\s]+)\1\s*\)/g,
        (match, quote, rawPath) => {
          if (rawPath.startsWith("//") || rawPath === base || rawPath.startsWith(`${base}/`)) {
            return match;
          }
          const clean = rawPath.split("?")[0]?.split("#")[0] ?? "";
          if (!clean) return match;
          const candidate = join(PUBLIC_DIR, clean);
          if (!existsSync(candidate) || !statSync(candidate).isFile()) return match;
          changed = true;
          return `url(${quote}${base}${rawPath}${quote})`;
        },
      );
      return changed ? { code: next, map: null } : null;
    },
  };
}

export default defineConfig({
  site: SITE,
  base: normalizedBase,
  trailingSlash: "ignore",

  integrations: [
    mdx(),
    solid(),
    sitemap({
      filter: (page) => {
        const path = new URL(page).pathname.replace(/\/$/, "");
        const legacy = `${normalizedBase === "/" ? "" : normalizedBase}/en`;
        return path !== legacy && !path.startsWith(`${legacy}/`);
      },
    }),
  ],

  vite: {
    // `mdxContent` - Toleranceable frantmater and virtual imports `<Preview>`:
    // The pages of the groups remain exactly the same as they were written.
    // `kitDeps` - Resulphur of the transiting dependence of whale (lucide-solid,
    // @kobalte/core, ... ) from `apps/docs` They are not visible due to the isolation of pnpm.
    // `devPublicCssBase` - Prefix `base` for `url("/...")` from `public/` in `astro dev`.
    plugins: [
      mdxContent(),
      kitDeps({ kitPackage: KIT_PACKAGE }),
      tailwindcss(),
      devPublicCssBase(normalizedBase),
    ],
    resolve: {
      // Massive, not object: only in array can you mix regulars (`solid`
      // Shouldn’t intercept `@stele-ui/ui/theme.css`) with string keys.
      alias: [
        {
          find: /^@stele-ui\/ui$/,
          replacement: fileURLToPath(new URL("../../packages/stele-ui/src/index.ts", import.meta.url)),
        },
        // Tokens and fonts are directly from the package.
        {
          find: "@stele-ui/ui/theme.css",
          replacement: fileURLToPath(new URL("../../packages/stele-ui/src/styles/theme.css", import.meta.url)),
        },
        {
          find: "@stele-ui/ui/fonts.css",
          replacement: fileURLToPath(new URL("../../packages/stele-ui/src/styles/fonts.css", import.meta.url)),
        },
      ],
    },
    // Solid packages are not a pre-bandlym: a duplicate solid-js breaks the reactivity in
    // (indicators(`<Preview>`).
    optimizeDeps: {
      exclude: ["@stele-ui/ui", "solid-js", "@kobalte/core", "lucide-solid"],
    },
  },

  markdown: {
    shikiConfig: {
      // Two themes at once: Shiki celebrates each token with a couple of variables
      // (`--shiki-light` / `--shiki-dark`), and which one of them decides CSS
      // Doc (`prose.css`) None `!important`, and not the client JS for that
      // You must: `defaultColor: false` does not write online `color`.
      //
      // GitHub Default is not “taste“ chosen: its palette matches the currents
      // `--code-*` Wheat (keywords) #cf222e / #ff7b72, lines #0a3069 / #a5d6ff
      // The following are the following:
      // The background is not from the subject, but from the background `--code-bg`: surface of the code in
      // The dock follows the subject of the page.
      themes: { light: "github-light-default", dark: "github-dark-default" },
      defaultColor: false,
      wrap: false,
    },
  },

  build: {
    inlineStylesheets: "auto",
  },

  devToolbar: {
    enabled: false,
  },
});
