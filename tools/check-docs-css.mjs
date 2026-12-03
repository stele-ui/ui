#!/usr/bin/env node
/**
 * STELE UI – CLAT CLASSES FUCKED IN CSS DOKS
 * ────────────────────────────────────────────────────────────────────────────
 * Doc collects Tailwind from the library’s source, not from the bag, and does so
 * row `@source` in `apps/docs/src/styles/global.css`The way is considered
 * from the CSS file itself(`src/styles/`), i.e., one extra one) `..` Doesn’t break the assembly--
 * Tailwind silently misses a non-existent catalogue. As a result of the CSS dock
 * weigh 37 kB instead of 77 kB, and the components lost everything they described
 * In library source only: horizontal padding buttons, icon size
 * within them, `data-[pressed]` At Toggle’s, `data-[checked]` Switch, tape
 * The ButtonGroup, positioning the contents of the dialog.
 *
 * The assembly is still green, so you need to check the result:
 * The script looks at the collected CSS docs and demands that the “measer“ utilites —
 * The only people who meet are the library’s originals.
 *
 * Start (required dock):
 *
 *     pnpm build:docs && pnpm check:docs-css
 */

import { readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");
const DIST = join(ROOT, "apps/docs/dist");

if (!statSync(DIST, { throwIfNoEntry: false })) {
  console.error(`♪ No dock collected: ${relative(ROOT, DIST)}First pnpm beild:docs.`);
  process.exit(1);
}

/** CSS minimum weight: insurance for “constant but empty“. */
const MIN_BYTES = 60_000;

/**
 * Lighthouses are fragments of rules that Tailwind generates only from classrooms
 * For everyone, it’s indicated that it will break without it.
 */
const SENTINELS = [
  ["h-control-md", "(Button, Input, Select, Toggle)"],
  ["px-5", "horizontal paddings of a large button"],
  ["svg:not", "Icon size inside buttons (other than lucide draws 24px)"],
  ["data-pressed", "Toggle active status"],
  ["data-checked", "Switch and Checkbox status enabled"],
  ["margin-left:-1px", "BouttonGroup boundary sticker (other than 2px)"],
  ["starting", "The appearance of layers (@starting-style)"],
  ["grid-template-columns", "Calendar and DataTable"],
];

const cssFiles = readdirSync(join(DIST, "_astro"))
  .filter((name) => name.endsWith(".css"))
  .map((name) => join(DIST, "_astro", name));

if (cssFiles.length === 0) {
  console.error("♪ There are no CSS files in apps/docs/dist/_astroke.");
  process.exit(1);
}

const css = cssFiles.map((file) => readFileSync(file, "utf8")).join("\n");
const bytes = Buffer.byteLength(css, "utf8");

const problems = [];
if (bytes < MIN_BYTES) {
  problems.push(
    `CSS doki weighs ${(bytes / 1024).toFixed(1)} kB (expected ≥ ${MIN_BYTES / 1024} (kB) — The library appears unscanned`,
  );
}
for (const [needle, what] of SENTINELS) {
  if (!css.includes(needle)) problems.push(`No “${needle}“ Broken: ${what}`);
}

if (problems.length > 0) {
  console.error(`\n  CSS docs do not contain library classes(${problems.length}):`);
  for (const problem of problems) console.error(`  · ${problem}`);
  console.error(
    "\n Check @source in Apps/docs/src/styles/global.css: path is considered from file itself," +
      `\From here to the library’s source levels are exactly four levels: ${"../../../../packages/stele-ui/src"}`,
  );
  process.exit(1);
}

console.log(`CSS docs: ${cssFiles.length} file(s), ${(bytes / 1024).toFixed(1)} kB`);
console.log(`Component style markers found: ${SENTINELS.length} from ${SENTINELS.length}`);
console.log("✓ The documentation stylesheet contains the component classes");
