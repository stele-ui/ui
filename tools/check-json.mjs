#!/usr/bin/env node
/**
 * STELE UI — All JSON FLYLS OF THE BALD REPOSORY
 * ────────────────────────────────────────────────────────────────────────────
 * A cheap test that catches expensive breakups once root
 * `package.json` was recorded with literal sequence `\n` at the end
 * (effect of hand-claying of strings instead of a serillizer) - and it dropped **All**
 * Commands `pnpm` The same is true: in 10 groups and in the CI. The error of the species is “unrecognised JSON“
 * “Package.json“ is worth minutes to repair, but an hour to diagnose, because
 * The symptom looks like anything but the cause.
 *
 * The script removes all the JSON files that affect assembly and prints
 * The first step is to start the first step `pnpm check`.
 */

import { readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");

/** Everything that is read pnpm, tsc, generator and Astro. */
function collect() {
  const files = [
    "package.json",
    "tools/manifest.json",
    "registry.json",
    "tsconfig.base.json",
    "tsconfig.json",
    "tsconfig.demos.json",
    "tsconfig.demos-dist.json",
    "apps/docs/src/data/registry.json",
  ];
  for (const root of ["packages", "apps"]) {
    for (const entry of readdirSync(join(ROOT, root))) {
      const candidate = join(ROOT, root, entry, "package.json");
      if (statSync(candidate, { throwIfNoEntry: false })) files.push(relative(ROOT, candidate));
    }
  }
  return files;
}

const problems = [];
let checked = 0;

for (const file of collect()) {
  const path = join(ROOT, file);
  if (!statSync(path, { throwIfNoEntry: false })) continue;
  checked += 1;
  const text = readFileSync(path, "utf8");
  try {
    JSON.parse(text);
  } catch (error) {
    const line = text.slice(0, error.message.match(/position (\d+)/)?.[1] ?? 0).split("\n").length;
    problems.push(`${file}: ${error.message} (approximately line) ${line})`);
  }
  // We’re getting a habit of writing separately `\n` Instead of translating the line.
  if (text.endsWith("\\n")) problems.push(`${file}: File ends with literal “\\“n“ instead of translating the line`);
  if (!text.endsWith("\n")) problems.push(`${file}: No translation of the line at the end of the file`);
}

if (problems.length > 0) {
  console.error(`\n ♪ Unrequited JSON(${problems.length}) is the pnpm and tsc drops:\n`);
  for (const problem of problems) console.error(`  · ${problem}`);
  console.error("\n Rule the file in its entirety, not in a row: JSON is collecting a serillizer, not a glue.");
  process.exit(1);
}

console.log(`JSON files checked: ${checked}`);
console.log("✓ All JSON files parse and end with a newline");
