#!/usr/bin/env node
/** Detect installation commands that still name the unscoped package or the Git repository. */

import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const targets = ["README.md", "packages/stele-ui/README.md", "apps/docs/src/content", "apps/docs/src/lib/content"];
const obsolete = /^([ \t]*)(?:pnpm add|npm (?:install|i))[ \t]+["']?(?:stele-ui(?:@[^"'\s]+)?|(?:git\+)?https:\/\/github\.com\/stele-ui\/ui(?:\.git)?)["']?[ \t]*$/gm;
const command = "pnpm add @stele-ui/ui";
const fix = process.argv.includes("--fix");

function filesIn(path) {
  return readdirSync(path, { withFileTypes: true }).flatMap((entry) => {
    const child = join(path, entry.name);
    if (entry.isDirectory()) return filesIn(child);
    return /\.(mdx?|ts)$/.test(entry.name) ? [child] : [];
  });
}

const files = targets.flatMap((target) => {
  const path = join(root, target);
  return target.endsWith(".md") ? [path] : filesIn(path);
});
const outdated = [];
for (const file of files) {
  const source = readFileSync(file, "utf8");
  const updated = source.replace(obsolete, `$1${command}`);
  if (source === updated) continue;
  outdated.push(relative(root, file));
  if (fix) writeFileSync(file, updated);
}

if (outdated.length && !fix) {
  for (const file of outdated) console.error(`Obsolete installation command in ${file}`);
  console.error(`Use ${command} or link to the installation guide.`);
  process.exitCode = 1;
} else {
  console.log(`Verified ${files.length} files${outdated.length ? ` and updated ${outdated.length}` : ""}.`);
}
