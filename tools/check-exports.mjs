#!/usr/bin/env node
/**
 * STELE UI - Public CONTRACT OF THE PACKET
 * ────────────────────────────────────────────────────────────────────────────
 * It’s not the source that checks out, but what actually goes away to the consumer: `exports`,
 * `files` and the tar archives `npm pack`.
 *
 * Why: `exports["./styles.css"]` indicated `dist/stele-ui.css`, which is not
 * There was (Rollup is not an emite CSS-chank if no module of it existed)
 * No repository check has seen this: the demo was going to be
 * The plagin was used to build the docs from the source and the collection was going through the virtual plagin module
 * I got it `ERR_MODULE_NOT_FOUND` I’m in a place of the right.
 *
 * The script catches three classes of defects:
 *   · Move `exports` leads to a file that is not in the archive;
 *   · File from `files` does not exist (npm silently misses such);
 *   · barrel or types not entered into the archive (not completed `pnpm build`).
 *
 * No network needed: `npm pack --dry-run` Doesn’t publish or download.
 */

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");
const PKG_DIR = join(ROOT, "packages/stele-ui");
const pkg = JSON.parse(readFileSync(join(PKG_DIR, "package.json"), "utf8"));

/* ── 1. Files promised by the export map ───────────────────────────────────── */

const targets = [];
const collect = (value, path) => {
  if (typeof value === "string") targets.push({ path, file: value });
  else for (const [key, nested] of Object.entries(value)) collect(nested, `${path}${key}`);
};
collect(pkg.exports ?? {}, "exports");

for (const field of ["main", "module", "types", "style", "browser"]) {
  if (typeof pkg[field] === "string") targets.push({ path: field, file: pkg[field] });
}

/* ── 2. The contents of the archives ─────────────────────────────────────────────────── */

let packed;
try {
  const raw = execFileSync("npm", ["pack", "--dry-run", "--json", "--ignore-scripts"], {
    cwd: PKG_DIR,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });
  packed = JSON.parse(raw)[0];
} catch (error) {
  console.error("♪ npm pack --dry-run failed:");
  console.error(error.stderr?.toString() || error.message);
  process.exit(1);
}

const inTarball = new Set(packed.files.map((f) => f.path));
const normalize = (p) => p.replace(/^\.\//, "");

/* ── 3. Reconciliation ────────────────────────────────────────────────────────────── */

const problems = [];

for (const { path, file } of targets) {
  const clean = normalize(file);
  // Shablon (in Russian(`./styles/*`) check the catalogue, not the file.
  const ok = clean.endsWith("/*")
    ? [...inTarball].some((f) => f.startsWith(clean.slice(0, -1)))
    : inTarball.has(clean);
  if (!ok) problems.push(`exports["${path.replace(/^exports/, "")}"] → ${file}: File not in the archive`);
}

for (const entry of pkg.files ?? []) {
  // `!pattern` - Except for the way: there’s nothing to check on the disk.
  if (entry.includes("*") || entry.startsWith("!")) continue;
  if (!existsSync(join(PKG_DIR, entry))) problems.push(`files: «${entry}“ There is no such thing as`);
}

for (const required of ["dist/index.js", "dist/index.d.ts", "src/styles/theme.css", "LICENSE"]) {
  if (!inTarball.has(required)) {
    problems.push(`Not in the archive ${required}${required.startsWith("dist/") ? " - not implemented `pnpm build`?" : ""}`);
  }
}

if (problems.length > 0) {
  console.error(`\n ♪ Public contract of the package broken(${problems.length}):`);
  for (const p of problems) console.error(`  · ${p}`);
  process.exit(1);
}

const size = (packed.size / 1024).toFixed(1);
console.log(`Package: ${pkg.name}@${pkg.version} — ${packed.entryCount} files, ${packed.unpackedSize ? (packed.unpackedSize / 1024).toFixed(1) : "?"} kB unpacked, ${size} kB Archives`);
console.log(`Subway to exports: ${targets.length} - Everyone’s going to the existing files`);
console.log("♪ Public contract package matches the contents of the archive");
