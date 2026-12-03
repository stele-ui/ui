#!/usr/bin/env node
/**
 * STELE UI - VERIFICATION OF THE REFERENCE OF A FREEDOM
 * ────────────────────────────────────────────────────────────────────────────
 * Doc is published in a sub-catalogue (in the United States(`/stele-ui`), The following are the main internal and internal factors that are relevant to the implementation of the Convention:
 * The reference must start with the publication base and run to a file that is real
 * lies in `apps/docs/dist`.
 *
 * Why separate script: the previous version of the test cut the base from the beginning
 * `href` And I looked for the rest of the files `/stele-uifavicon.svg`
 * (slipper) `BASE_URL` without slash with `favicon.svg`) looked like a valide
 * `/favicon.svg` - and four bits of icon, website map and font links
 * The rule here is more strict: the base must be separated
 * border segment (indicated(`/stele-ui` or `/stele-ui/...`), or the link is broken.
 *
 * Start (required dock):
 *
 *     pnpm build:docs && pnpm check:links
 *     DOCS_BASE=/ pnpm check:links
 */

import { readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");
const DIST = join(ROOT, "apps/docs/dist");

const rawBase = process.env.DOCS_BASE ?? "/stele-ui";
const BASE = rawBase === "/" ? "" : `/${rawBase.replace(/^\/+|\/+$/g, "")}`;

if (!statSync(DIST, { throwIfNoEntry: false })) {
  console.error(`♪ No dock collected: ${relative(ROOT, DIST)}First pnpm beild:docs.`);
  process.exit(1);
}

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}

const files = walk(DIST);
const pages = files.filter((file) => file.endsWith(".html"));
const assets = new Set(files.map((file) => `/${relative(DIST, file)}`));

/** Is the file real? Letting only `index.html` For the path-catalogs. */
function exists(path) {
  if (assets.has(path)) return true;
  const trimmed = path.replace(/\/+$/, "");
  return assets.has(`${trimmed}/index.html`) || (trimmed === "" && assets.has("/index.html"));
}

/** `false`, if the base is not separated by the segment boundary: `/stele-uifavicon.svg`. */
function hasBaseBoundary(href) {
  if (BASE === "") return true;
  return href === BASE || href.startsWith(`${BASE}/`);
}

const broken = [];
let checked = 0;

for (const page of pages) {
  const html = readFileSync(page, "utf8");
  const refs = html.matchAll(/(?:href|src)="([^"]+)"/g);
  for (const [, href] of refs) {
    if (!href || /^(?:https?:|mailto:|tel:|data:|blob:|javascript:|\/\/)/.test(href)) continue;
    // The anchor inside the page and the quary string does not affect the file.
    const path = href.split("#")[0].split("?")[0];
    if (path === "") continue;
    if (!path.startsWith("/")) continue; // Astro’s relative links do not generate
    checked += 1;

    if (!hasBaseBoundary(path)) {
      broken.push({ page: relative(DIST, page), href, why: `No publication base ${BASE}` });
      continue;
    }
    const target = BASE ? path.slice(BASE.length) || "/" : path;
    if (!exists(target.startsWith("/") ? target : `/${target}`)) {
      broken.push({ page: relative(DIST, page), href, why: "file not indist" });
    }
  }
}

console.log(`Publication base: ${BASE || "/"}`);
console.log(`Checked: ${pages.length} pages, ${checked} internal references`);

if (broken.length > 0) {
  const unique = new Map();
  for (const item of broken) {
    const key = `${item.href} — ${item.why}`;
    if (!unique.has(key)) unique.set(key, item);
  }
  console.error(`\n  Crash links: ${broken.length} (unique: ${unique.size}):\n`);
  for (const item of unique.values()) {
    console.error(`  ${item.href}  [${item.why}]  - I’m not sure. ${item.page}`);
  }
  process.exit(1);
}

console.log("✓ All internal links resolve under the configured base path");
