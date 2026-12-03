#!/usr/bin/env node
/**
 * STELE UI – ARTEF GENERATOR
 * ────────────────────────────────────────────────────────────────────────────
 * Reads tools/manifest.json, the components’ source and the MDX pages of the dock,
 * then he collects, in a deterministic manner:
 *
 *   1. Packages/stele-ui/src/index.ts — barrel file of the library
 *   2. Registry.json is a machine-readable library registry
 *   3. Apps/docs/src/data/registry.json — The same register for dock
 *
 * None of these files are edited by hand: the original or
 * frontmatter'And MDX is the only way to change things.
 *
 * Start: node tools/generate.mjs [--check]
 *          --check is not to write files, but to fall if they are obsolete (for CI).
 */

import { readFileSync, writeFileSync, existsSync, readdirSync, statSync, mkdirSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");
const UI_DIR = join(ROOT, "packages/stele-ui/src/components/ui");
const DOCS_CONTENT = join(ROOT, "apps/docs/src/content/components");
const BARREL = join(ROOT, "packages/stele-ui/src/index.ts");
const REGISTRY_ROOT = join(ROOT, "registry.json");
const REGISTRY_DOCS = join(ROOT, "apps/docs/src/data/registry.json");

const CHECK = process.argv.includes("--check");
const manifest = JSON.parse(readFileSync(join(__dirname, "manifest.json"), "utf8"));

/* ── Minimum parser, frontmatter ───────────────────────────────────────── */

function parseFrontmatter(source) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---/.exec(source);
  if (!match) return { data: {}, body: source };

  const data = {};
  for (const rawLine of match[1].split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const sep = line.indexOf(":");
    if (sep === -1) continue;
    const key = line.slice(0, sep).trim();
    let value = line.slice(sep + 1).trim();

    if (value.startsWith("[") && value.endsWith("]")) {
      value = value
        .slice(1, -1)
        .split(",")
        .map((item) => item.trim().replace(/^["']|["']$/g, ""))
        .filter(Boolean);
    } else {
      value = value.replace(/^["']|["']$/g, "");
      if (value === "true") value = true;
      else if (value === "false") value = false;
    }
    data[key] = value;
  }
  return { data, body: source.slice(match[0].length) };
}

/* ── Distribution of component source ─────────────────────────────────────────── */

/** Component can be a file `ui/name.tsx` or folder `ui/name/index.tsx`. */
function resolveComponentFiles(id) {
  const flat = join(UI_DIR, `${id}.tsx`);
  const folder = join(UI_DIR, id);

  if (existsSync(flat)) return [flat];
  if (existsSync(folder)) {
    return readdirSync(folder)
      .filter((file) => file.endsWith(".tsx") && !file.includes(".test."))
      .sort()
      .map((file) => join(folder, file));
  }
  return [];
}

function collectExports(files) {
  const names = new Set();
  const patterns = [
    /export\s+(?:async\s+)?function\s+([A-Z][A-Za-z0-9_]*)/g,
    /export\s+const\s+([A-Z][A-Za-z0-9_]*)\s*[:=]/g,
    /export\s+class\s+([A-Z][A-Za-z0-9_]*)/g,
  ];
  for (const file of files) {
    const source = readFileSync(file, "utf8");
    for (const pattern of patterns) {
      for (const match of source.matchAll(pattern)) names.add(match[1]);
    }
  }
  return [...names].sort();
}

function collectExportedTypes(files) {
  const names = new Set();
  const pattern = /export\s+type\s+([A-Z][A-Za-z0-9_]*)/g;
  for (const file of files) {
    for (const match of readFileSync(file, "utf8").matchAll(pattern)) names.add(match[1]);
  }
  return [...names].sort();
}

/* ── Compilation of the registry ───────────────────────────────────────────────────────── */

const owned = new Map();
const components = [];
const warnings = [];

for (const [groupId, group] of Object.entries(manifest.groups)) {
  for (const id of group.components) {
    if (owned.has(id)) {
      warnings.push(`Duplicate "${id}":: Groups "${owned.get(id)}" and "${groupId}"`);
      continue;
    }
    owned.set(id, groupId);

    const files = resolveComponentFiles(id);
    const docsFile = join(DOCS_CONTENT, `${id}.mdx`);
    const hasDocs = existsSync(docsFile);

    let meta = {};
    if (hasDocs) {
      meta = parseFrontmatter(readFileSync(docsFile, "utf8")).data;
    } else {
      warnings.push(`No dock page: Apps/docs/src/Content/components/${id}.mdx`);
    }

    if (files.length === 0) {
      warnings.push(`No source: packages/stel-ui/src/components/ui/${id}.tsx`);
    }

    components.push({
      id,
      name: meta.title || id,
      group: groupId,
      description: meta.description || "",
      keywords: Array.isArray(meta.keywords) ? meta.keywords : [],
      status: meta.status || "draft",
      since: meta.since || null,
      exports: files.length ? collectExports(files) : [],
      types: files.length ? collectExportedTypes(files) : [],
      files: files.map((file) => relative(ROOT, file)),
      docs: hasDocs ? relative(ROOT, docsFile) : null,
    });
  }
}


const { name, version } = JSON.parse(readFileSync(join(ROOT, "packages/stele-ui/package.json"), "utf8"));

const registry = {
  $schema: "https://stele-ui.dev/registry.schema.json",
  name,
  version,
  base: "monochrome",
  baseFontSize: 14,
  generated: true,
  counts: {
    total: components.length,
  },
  groups: Object.entries(manifest.groups).map(([id, group]) => ({
    id,
    title: group.title,
    count: group.components.length,
  })),
  components: components.sort((a, b) => a.id.localeCompare(b.id)),
};

/* ── Barrel ───────────────────────────────────────────────────────────────── */

const barrelLines = [
  "// ┌──────────────────────────────────────────────────────────────────────────┐",
  "// │  - Don’t edit with your hands.                                 │",
  "// │  Source: tools/manifest.json + packages/stele-ui/src/components/ui/    │",
  "// │  Reschedule: pnpm gen                                                   │",
  "// └──────────────────────────────────────────────────────────────────────────┘",
  "",
  'export { cn } from "./lib/cn";',
  "",
];

for (const [groupId, group] of Object.entries(manifest.groups)) {
  const ids = group.components.filter((id) => resolveComponentFiles(id).length > 0).sort();
  if (ids.length === 0) continue;
  barrelLines.push(`// ${group.title}`);
  for (const id of ids) barrelLines.push(`export * from "./components/ui/${id}";`);
  barrelLines.push("");
}

const barrel = barrelLines.join("\n");

/* ── Recording/checking ────────────────────────────────────────────────────── */

const outputs = [
  [BARREL, barrel],
  [REGISTRY_ROOT, `${JSON.stringify(registry, null, 2)}\n`],
  [REGISTRY_DOCS, `${JSON.stringify(registry, null, 2)}\n`],
];

if (CHECK) {
  const stale = outputs.filter(([file, content]) => !existsSync(file) || readFileSync(file, "utf8") !== content);
  if (stale.length > 0) {
    console.error("♪ The files are old and old. Start `pnpm gen`:");
    for (const [file] of stale) console.error(`  · ${relative(ROOT, file)}`);
    process.exit(1);
  }
  console.log("♪ Artifacts generated are relevant");
} else {
  for (const [file, content] of outputs) {
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, content, "utf8");
  }
  console.log(`✓ Generated component exports and registries for ${registry.counts.total} components`);
}

for (const warning of warnings) console.warn(`⚠ ${warning}`);
