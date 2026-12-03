#!/usr/bin/env node
/**
 * STELE UI – CHARACTERY OF COLETTS
 * ────────────────────────────────────────────────────────────────────────────
 * The design of the library is held on the currents: the only place where values live
 * The color is packages/stele-ui/src/styles/them.css. Any hex or rgb() in
 * The components break the dark theme and re-definition of the brand in the consumer.
 *
 * The script is looking for:
 *   · Tailwind-arbitrary colours: bg-[#fff], text-[rgb(...)], border-[oklch(...)]
 *   Inline-steel: style={{ color: "#fff" }}
 *   CSS colour properties: color: #fff, background: rgb(...)
 *   · SVG attributes: flul="#fff", stroke="#333"
 *
 * Exceptions: Theme.css, fons.css, docs showing palettes
 * (noted by comment) `stele-allow-hardcoded-color`).
 */

import { readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, extname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");

const SCAN_DIRS = ["packages/stele-ui/src", "apps/docs/src"];
const EXTENSIONS = new Set([".ts", ".tsx", ".css", ".astro", ".mdx", ".jsx", ".js"]);
const SKIP = [
  /styles[/\\]theme\.css$/,
  /styles[/\\]fonts\.css$/,
  /node_modules/,
  /\.test\.tsx?$/,
];
const ALLOW_MARKER = "stele-allow-hardcoded-color";

/* The Tailwind palitator is by name:
   `bg-white` - as hard code as `bg-[#fff]`, but I can’t see it. */
const PALETTE =
  "slate|gray|grey|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose";
const UTILITY =
  "bg|text|border|ring|divide|outline|decoration|fill|stroke|from|via|to|shadow|accent|caret|placeholder";
const NAMED_COLOR =
  "red|blue|green|black|white|gray|grey|yellow|orange|purple|pink|brown|cyan|magenta|lime|navy|teal|silver|maroon|olive|aqua|fuchsia|beige|gold|coral|salmon|tomato|violet|indigo";

const PATTERNS = [
  { name: "Tailwind Arbitrary Color", regex: /\[(?:#|rgb\(|hsl\(|oklch\()/g },
  {
    name: "Tailwind palette class",
    regex: new RegExp(`\\b(?:${UTILITY})-(?:white|black|(?:${PALETTE})-\\d{2,3})\\b`, "g"),
  },
  { name: "Internet", regex: /(?:color|background|backgroundColor|borderColor|fill|stroke)\s*:\s*["'`](?:#|rgb\(|hsl\(|oklch\()/g },
  {
    name: "Name color in style",
    regex: new RegExp(`(?:color|background|backgroundColor|borderColor|fill|stroke)\\s*:\\s*["'\`](?:${NAMED_COLOR})["'\`]`, "gi"),
  },
  { name: "CSS colour properties", regex: /(?:^|[\s;{])(?:color|background|background-color|border-color|outline-color|fill|stroke)\s*:\s*(?:#|rgb\(|hsl\(|oklch\()/g },
  { name: "SVG-attribute", regex: /\b(?:fill|stroke|stop-color)\s*=\s*["'](?:#|rgb\(|hsl\()/g },
];

function walk(dir) {
  const out = [];
  if (!statSafe(dir)) return out;
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const stats = statSync(full);
    if (stats.isDirectory()) {
      if (entry === "node_modules" || entry === "dist" || entry === ".astro") continue;
      out.push(...walk(full));
    } else if (EXTENSIONS.has(extname(entry))) {
      out.push(full);
    }
  }
  return out;
}

function statSafe(path) {
  try {
    return statSync(path);
  } catch {
    return null;
  }
}

const violations = [];
let scanned = 0;

for (const dir of SCAN_DIRS) {
  for (const file of walk(join(ROOT, dir))) {
    const rel = relative(ROOT, file);
    if (SKIP.some((pattern) => pattern.test(file))) continue;
    scanned += 1;

    const lines = readFileSync(file, "utf8").split(/\r?\n/);
    lines.forEach((line, index) => {
      if (line.includes(ALLOW_MARKER)) return;
      for (const { name, regex } of PATTERNS) {
        regex.lastIndex = 0;
        if (regex.test(line)) {
          violations.push({ file: rel, line: index + 1, name, text: line.trim().slice(0, 120) });
          break;
        }
      }
    });
  }
}

console.log(`Files scanned: ${scanned}`);

if (violations.length > 0) {
  console.error(`\n ♪ Color code outside thee.css(${violations.length}):\n`);
  for (const violation of violations.slice(0, 40)) {
    console.error(`  ${violation.file}:${violation.line}  [${violation.name}]`);
    console.error(`      ${violation.text}`);
  }
  if (violations.length > 40) console.error(`\n... and another ${violations.length - 40}`);
  console.error("\N Use currents: bg-card, text-muted-foreground, book-border, etc.");
  console.error(`A conscious exception is noted by the commentary ${ALLOW_MARKER}.`);
  process.exit(1);
}

console.log("✓ Component colors use theme tokens");
