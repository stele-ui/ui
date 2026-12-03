#!/usr/bin/env node
/** Checks the source materials, public exports and documentation of the Stele UI components. */

import { readFileSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");
const registry = JSON.parse(readFileSync(join(ROOT, "registry.json"), "utf8"));
const manifest = JSON.parse(readFileSync(join(__dirname, "manifest.json"), "utf8"));

const byId = new Map(registry.components.map((component) => [component.id, component]));
const errors = [];
const warnings = [];

// Complete source and documentation
for (const component of registry.components) {
  const where = `${component.group}/${component.id}`;
  if (component.files.length === 0) {
    errors.push(`${where}: no source`);
    continue;
  }
  if (!component.docs) {
    errors.push(`${where}: no dock page`);
    continue;
  }
  if (component.exports.length === 0) errors.push(`${where}:: No known exports`);
  if (!component.description) errors.push(`${where}: empty descriction in the frantmatter`);
  if (component.keywords.length < 3) {
    warnings.push(`${where}: less than 3 key words in the frantmatter`);
  }
  if (component.status === "draft") warnings.push(`${where}:: Draft status`);

  // Tests are mandatory for interactive components.
  const hasTest = existsSync(join(ROOT, "packages/stele-ui/src/components/ui", `${component.id}.test.tsx`))
    || existsSync(join(ROOT, "packages/stele-ui/src/components/ui", component.id, `${component.id}.test.tsx`));
  if (!hasTest) warnings.push(`${where}: no test`);
}

// Groups from the roster must coincide with the manifesto
for (const [groupId, group] of Object.entries(manifest.groups)) {
  for (const id of group.components) {
    const component = byId.get(id);
    if (component && component.group !== groupId) {
      errors.push(`${id}:: Register group "${component.group}" ♪ the manifesto "${groupId}"`);
    }
  }
}

/* ── Report ────────────────────────────────────────────────────────────────── */

const total = registry.components.length;
console.log(`Total components: ${total}`);
for (const group of registry.groups) {
  const done = registry.components.filter((c) => c.group === group.id && c.files.length > 0).length;
  const bar = "█".repeat(Math.round((done / group.count) * 20)).padEnd(20, "·");
  console.log(`  ${bar} ${done}/${group.count}  ${group.title}`);
}

if (warnings.length > 0) {
  console.warn(`\n . Warnings(${warnings.length}):`);
  for (const warning of warnings.slice(0, 30)) console.warn(`  · ${warning}`);
  if (warnings.length > 30) console.warn(`  ...and another ${warnings.length - 30}`);
}

if (errors.length > 0) {
  console.error(`\n : Component errors (${errors.length}):`);
  for (const error of errors) console.error(`  · ${error}`);
  process.exit(1);
}

console.log("\n✓ The registry, source, and documentation agree");
