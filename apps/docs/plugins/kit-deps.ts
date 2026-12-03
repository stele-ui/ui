/**
 * STELE UI — A TRANSITLY WAITING RESOLUTION
 * ────────────────────────────────────────────────────────────────────────────
 * Whale components and live examples are imported `lucide-solid`, `@kobalte/core`
 * and other packages declared as dependents `stele-ui`, Not the docks.
 * pnpm isolates addictions, therefore from `apps/docs` These names won’t get any more excited,
 * and assembly falls on Rolldown validd to resolve import.
 *
 * Add them to `apps/docs/package.json` No - Installation of Packages
 * So the plagin will re-ember them the way Vite would
 * Inside whale package: imported `packages/stele-ui`, and the resolve
 * It comes from there with normal conditions (i.e., the ESM assembly is covered, not the ESM assembly)
 * CommonJS — otherwise SSR content collection pops up `module is not defined`).
 */

import { createRequire } from "node:module";
import { dirname, join } from "node:path";

import type { Plugin } from "vite";

/** The exact thing is that whale re-exports outside, the list doesn’t grow by itself. */
const KIT_DEPENDENCIES = [
  "@corvu/drawer",
  "@corvu/otp-field",
  "@corvu/resizable",
  "@internationalized/date",
  "@kobalte/core",
  "@tanstack/solid-table",
  "class-variance-authority",
  "clsx",
  "embla-carousel-solid",
  "lucide-solid",
  "tailwind-merge",
];

/** Name of package from the clause: `@kobalte/core/dialog` → `@kobalte/core`. */
function packageName(source: string): string {
  const parts = source.split("/");
  return source.startsWith("@") ? parts.slice(0, 2).join("/") : (parts[0] ?? "");
}

export type KitDepsOptions = {
  /** Path to `packages/stele-ui/package.json`. */
  kitPackage: string;
};

export function kitDeps(options: KitDepsOptions): Plugin {
  const require = createRequire(options.kitPackage);
  const packageJson = require(options.kitPackage) as { dependencies?: Record<string, string> };
  const names = new Set([...KIT_DEPENDENCIES, ...Object.keys(packageJson.dependencies ?? {})]);

  const root = dirname(options.kitPackage);
  const importer = join(root, "package.json");
  const cache = new Map<string, string | null>();

  return {
    name: "stele-kit-deps",
    enforce: "pre",

    async resolveId(source, caller, resolveOptions) {
      if (!names.has(packageName(source))) return null;

      // We only touch imports from the dock and from the whale — the bags we’re not doing.
      const from = caller ?? "";
      if (!from.includes("apps/docs") && !from.includes("packages/stele-ui")) return null;

      const cached = cache.get(source);
      if (cached !== undefined) return cached;

      const resolved = await this.resolve(source, importer, {
        ...resolveOptions,
        skipSelf: true,
      });

      const id = resolved?.id ?? null;
      cache.set(source, id);
      return id;
    },
  };
}

export default kitDeps;
