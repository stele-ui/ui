#!/usr/bin/env node
/**
 * STELE UI – OG-KARTINOK GENERATOR
 * ────────────────────────────────────────────────────────────────────────────
 * The Messengers and Social media don’t know how to do SVG: `og:image` I have to be on my own
 * 1200×630. The script collects HTML in library design (monochrome, hairline,
 * radii 2/4px, Inter + JetBrains Mono is a woff2 that is the same as on the website)
 * And he’s filming it with a headless browser.
 *
 * Launch from the root of the repository:
 *
 *     node apps/docs/scripts/make-og.mjs
 *
 * Result: `apps/docs/public/og.png` and `og-dark.png`.
 * The generated files are switched: the dock assembly should not depend on whether,
 * The script needs to be able to get a picture
 * Repaint with one team.
 *
 * The browser is searched at CHROME, then at standard machos/Linux locations.
 * Color values — from `packages/stele-ui/src/styles/theme.css`.
 */

import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const DOCS = resolve(HERE, "..");
const PUBLIC_DIR = join(DOCS, "public");
const FONT_DIR = join(PUBLIC_DIR, "fonts");

const WIDTH = 1200;
const HEIGHT = 630;

/* The same currents as in the.css: the light and dark steps. */
const THEMES = [
  {
    file: "og.png",
    tokens: {
      background: "#f5f5f7",
      card: "#ffffff",
      foreground: "#111111",
      muted: "#666666",
      border: "#e0e0e0",
      grid: "rgba(17,17,17,0.05)",
      tagBg: "#ededed",
      tagText: "#333333",
    },
  },
  {
    file: "og-dark.png",
    tokens: {
      background: "#1a1a1c",
      card: "#232326",
      foreground: "#eaeaea",
      muted: "#8e8e93",
      border: "#3a3a3f",
      grid: "rgba(255,255,255,0.05)",
      tagBg: "#2f2f33",
      tagText: "#aaaaaa",
    },
  },
];

const CANDIDATES = [
  process.env.CHROME,
  "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
].filter(Boolean);

function findBrowser() {
  for (const candidate of CANDIDATES) {
    if (candidate && existsSync(candidate)) return candidate;
  }
  return null;
}

/** Sets woff2 as data-URI: file:// + @font-face inheadless is unreliable. */
function fontFace(family, file, weight) {
  const path = join(FONT_DIR, file);
  if (!existsSync(path)) return "";
  const base64 = readFileSync(path).toString("base64");
  return `@font-face{font-family:"${family}";src:url(data:font/woff2;base64,${base64}) format("woff2");font-weight:${weight};font-style:normal;}`;
}

function html(tokens) {
  return `<!doctype html>
<html lang="ru"><head><meta charset="utf-8" />
<style>
${fontFace("Inter", "Inter-Regular.woff2", 400)}
${fontFace("Inter", "Inter-Medium.woff2", 500)}
${fontFace("Inter", "Inter-Bold.woff2", 700)}
${fontFace("JetBrains Mono", "JetBrainsMono-Regular.woff2", 400)}
${fontFace("JetBrains Mono", "JetBrainsMono-Bold.woff2", 700)}
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { width: ${WIDTH}px; height: ${HEIGHT}px; overflow: hidden; }
body {
  background: ${tokens.background};
  color: ${tokens.foreground};
  font-family: "Inter", system-ui, sans-serif;
  padding: 72px;
}
.grid {
  position: absolute; inset: 0;
  background-image:
    linear-gradient(to right, ${tokens.grid} 1px, transparent 1px),
    linear-gradient(to bottom, ${tokens.grid} 1px, transparent 1px);
  background-size: 22px 22px;
  background-position: 11px 11px;
}
.card {
  position: relative;
  height: 100%;
  border: 1px solid ${tokens.border};
  border-radius: 6px;
  background: ${tokens.card};
  padding: 56px;
  display: flex;
  flex-direction: column;
}
.tag {
  align-self: flex-start;
  background: ${tokens.tagBg};
  color: ${tokens.tagText};
  border-radius: 2px;
  padding: 8px 16px;
  font-family: "JetBrains Mono", monospace;
  font-size: 22px;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}
h1 { margin-top: 40px; font-size: 76px; font-weight: 700; letter-spacing: -0.01em; }
.lead { margin-top: 20px; font-size: 30px; font-weight: 500; }
.meta { margin-top: 12px; font-size: 24px; color: ${tokens.muted}; }
.footer {
  margin-top: auto;
  padding-top: 24px;
  border-top: 1px solid ${tokens.border};
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  font-family: "JetBrains Mono", monospace;
  font-size: 22px;
}
.footer b { font-weight: 700; }
.footer span { color: ${tokens.muted}; }
</style></head>
<body>
  <div class="grid"></div>
  <div class="card">
    <div class="tag">Monochrome UI kit for SolidJS</div>
    <h1>Stele UI</h1>
    <p class="lead">81 components for SolidJS</p>
    <p class="meta">Tailwind CSS v4 · Kobalte · lucide-solid · base cap 14px</p>
    <div class="footer">
      <b>stele-ui</b>
      <span>Open source code</span>
    </div>
  </div>
</body></html>`;
}

const browser = findBrowser();
if (!browser) {
  const missing = THEMES.filter((theme) => !existsSync(join(PUBLIC_DIR, theme.file)));
  if (missing.length === 0) {
    console.log("♪ OG cards are already in place, you don’t need a browser");
    process.exit(0);
  }
  console.error("♪ No headless browser found. Please specify CHROME=/driving/k/brother.");
  process.exit(1);
}

const work = mkdtempSync(join(tmpdir(), "stele-og-"));

try {
  for (const theme of THEMES) {
    const page = join(work, `${theme.file}.html`);
    const target = join(PUBLIC_DIR, theme.file);
    writeFileSync(page, html(theme.tokens), "utf8");

    execFileSync(
      browser,
      [
        "--headless",
        "--disable-gpu",
        "--hide-scrollbars",
        "--force-device-scale-factor=1",
        "--default-background-color=00000000",
        `--screenshot=${target}`,
        `--window-size=${WIDTH},${HEIGHT}`,
        pathToFileURL(page).href,
      ],
      { stdio: ["ignore", "ignore", "pipe"] },
    );

    console.log(`✓ ${theme.file}`);
  }
} finally {
  rmSync(work, { recursive: true, force: true });
}
