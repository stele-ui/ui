#!/usr/bin/env node
/** Check pages in the English source and verify the legacy /en routes after a build. */

import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const built = process.argv.includes("--built");
const root = new URL("../", import.meta.url);
const file = (path) => fileURLToPath(new URL(path, root));
const manifest = JSON.parse(readFileSync(file("tools/manifest.json"), "utf8"));
const ids = Object.values(manifest.groups).flatMap((group) => group.components);
const routes = ["", "docs/installation/", "docs/components/", "docs/theming/", "docs/accessibility/"];
const problems = [];

for (const id of ids) {
  if (!existsSync(file(`apps/docs/src/content/components/${id}.mdx`))) {
    problems.push(`Missing component page: ${id}.mdx`);
  }
  routes.push(`components/${id}/`);
}

if (built) {
  for (const route of routes) {
    for (const prefix of ["", "en/"]) {
      const page = file(`apps/docs/dist/${prefix}${route}index.html`);
      if (!existsSync(page)) {
        problems.push(`Missing built route: /${prefix}${route}`);
        continue;
      }
      const html = readFileSync(page, "utf8");
      const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
      if (!/<html[^>]+lang="en"/.test(html) || !canonical || !canonical.endsWith(`/${route}`) ||
          new URL(canonical).pathname.includes("/en/")) {
        problems.push(`Incorrect language or canonical URL: /${prefix}${route}`);
      }
    }
  }
}

if (problems.length) {
  for (const problem of problems) console.error(`- ${problem}`);
  process.exitCode = 1;
} else {
  console.log(`Verified ${ids.length} English component pages${built ? " and legacy routes" : ""}.`);
}
