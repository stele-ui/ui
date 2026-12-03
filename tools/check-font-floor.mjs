#!/usr/bin/env node
/**
 * STELE UI – MINIMUM KEGLE 14px
 * ────────────────────────────────────────────────────────────────────────────
 * The library rule: there is no text less than 14px, neither in the components nor in the dock.
 * It’s not a “wish“: 14px is the base size of a library, and any attempt to go below
 * it breaks reading on the retinus and on the dark topic.
 *
 * The script falls on:
 *   · text-[13px], text-[0.75rem] and any values below 14px / 0.875rem
 *   · CSS font-size: 11px / 0.68rem
 *   · Text-2xs class without token (not in library - only 14px and above)
 *
 * Technical signatures (table hats, tags) are also collected by 14px — discharge
 * And a capp, not a drop in the pie.
 */

import { readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, extname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");

const MIN_PX = 14;
const MIN_REM = 0.875;
const SCAN_DIRS = ["packages/stele-ui/src", "apps/docs/src"];
const EXTENSIONS = new Set([".ts", ".tsx", ".css", ".astro", ".mdx", ".jsx"]);
const SKIP = [/styles[/\\]theme\.css$/, /fonts\.css$/, /node_modules/, /\.test\.tsx?$/];

const violations = [];

function walk(dir) {
  const out = [];
  try {
    statSync(dir);
  } catch {
    return out;
  }
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const stats = statSync(full);
    if (stats.isDirectory()) {
      if (["node_modules", "dist", ".astro"].includes(entry)) continue;
      out.push(...walk(full));
    } else if (EXTENSIONS.has(extname(entry))) out.push(full);
  }
  return out;
}

function record(file, line, value, unit) {
  const tooSmall = unit === "px" ? value < MIN_PX : value < MIN_REM;
  if (tooSmall) {
    violations.push({ file: relative(ROOT, file), line, text: `${value}${unit} < ${MIN_PX}px` });
  }
}

let scanned = 0;
for (const dir of SCAN_DIRS) {
  for (const file of walk(join(ROOT, dir))) {
    if (SKIP.some((pattern) => pattern.test(file))) continue;
    scanned += 1;
    readFileSync(file, "utf8")
      .split(/\r?\n/)
      .forEach((line, index) => {
        for (const match of line.matchAll(/text-\[(\d+(?:\.\d+)?)(px|rem|em)\]/g)) {
          record(file, index + 1, Number(match[1]), match[2]);
        }
        // The leading point (6rem) is the same hard code but is not the main template.
        for (const match of line.matchAll(/text-\[\.(\d+)(px|rem|em)\]/g)) {
          record(file, index + 1, Number(`0.${match[1]}`), match[2]);
        }
        // CSS and online style: `font-size: 12px`, `"font-size": "0.6rem"`, `fontSize: 11`.
        for (const match of line.matchAll(/(?:font-size|fontSize)["']?\s*:\s*["'`]?(\d+(?:\.\d+)?|\.\d+)(px|rem|em)/g)) {
          record(file, index + 1, Number(match[1]), match[2]);
        }
        for (const match of line.matchAll(/text-\[(\d+(?:\.\d+)?)pt\]/g)) {
          // 1pt ≈ 1.333px
          record(file, index + 1, Number(match[1]) * 1.3333, "px");
        }
        if (/\btext-2xs\b|\btext-3xs\b/.test(line)) {
          violations.push({ file: relative(ROOT, file), line: index + 1, text: "14px class (text-2xs/3xs)" });
        }
      });
  }
}

console.log(`Files scanned: ${scanned}`);

if (violations.length > 0) {
  console.error(`\n  Kegl less ${MIN_PX}px (${violations.length}):\n`);
  for (const violation of violations) {
    console.error(`  ${violation.file}:${violation.line}  ${violation.text}`);
  }
  console.error("\The text size is 14px (text-sm / text-xs).");
  process.exit(1);
}

console.log(`✓ All font sizes meet the minimum of ${MIN_PX}px`);
