import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

import type { Loader, LoaderContext } from "astro/loaders";

import { normalizeFrontmatter, parseFrontmatterLoose } from "./frontmatter";

/* ────────────────────────────────────────────────────────────────────────────
   COMPONENT SYMPLE COLLECTION

   The state-owned globe downloader handles the frantmater strict YAML – and falls on
   The first page where the colons were found in the description:

       Descriction: The back component of the forms: mark, control, clue...

   The pages are written by eight independent groups in parallel, so “fall on the
   The first one is the worst possible behavior: one typing blocks the assembly
   I’m not sure what you’re doing.

   The downloader reads the same files, but removes the hat with tolerance (see para.
   `frontmatter.ts`) and skips the bit file with a warning instead of
   Stop assembly.

   Locali — Two Calls for One uploader: Russian Collection Reads
   `src/content/components`, English — `src/content/components/en`.
   English files are written in parallel and appear gradually, so the lack of a catalogue is not
   A mistake, and a normal condition: there’s no way.

   Rander is deliberately postponed(`deferredRender: true`): only then
   compiled MDX module is received prop `components`, and the challenge
   `<Preview client:only="solid" name="…" />` From page to page
   It’s an island, not a text.
   ──────────────────────────────────────────────────────────────────────────── */

/** `input-otp.mdx` → `input-otp`; the folders in place are glued with a hyphen. */
function entryId(relativePath: string): string {
  return relativePath
    .replace(/\.(md|mdx)$/i, "")
    .split(/[/\\]/)
    .filter(Boolean)
    .join("-");
}

function collectFiles(dir: string, prefix = "", skipDirs: readonly string[] = []): string[] {
  const out: string[] = [];

  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const relative = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      // The second lox catalogue belongs to another collection: otherwise English
      // The pages would have been in Russian under id `en-button`.
      if (!prefix && skipDirs.includes(entry.name)) continue;
      out.push(...collectFiles(join(dir, entry.name), relative, skipDirs));
    } else if (/\.(md|mdx)$/i.test(entry.name)) {
      out.push(relative);
    }
  }

  return out;
}

/**
 * The download scheme version. It goes into the digital record, so when you change logic,
 * (e.g., switching from pre-draft to a deferred brand) cache content
 * (`node_modules/.astro/data-store.json`) is disabled, otherwise Astro
 * Reuses old records, and pages silently lose live examples.
 */
const LOADER_VERSION = "stele-docs-loader:v3";

export type DocsLoaderOptions = {
  /** A catalogue with pages, relative to the root of the project. */
  base: string;
  /** Sub-catalogues that read another collection: `["en"]` For the Russians. */
  skipDirs?: readonly string[];
  /** The absence of a catalogue is not a mistake: English pages are written in parallel. */
  optional?: boolean;
};

export function docsLoader(options: DocsLoaderOptions): Loader {
  return {
    name: "stele-docs-loader",
    async load(context: LoaderContext): Promise<void> {
      const dir = new URL(options.base, context.config.root).pathname;

      if (!existsSync(dir)) {
        if (!options.optional) {
          context.logger.warn(`No page catalogue found: ${options.base}`);
        }
        context.logger.info("Component pages downloaded: 0");
        return;
      }

      const files = collectFiles(dir, "", options.skipDirs ?? []);
      const seen = new Set<string>();

      for (const relative of files) {
        const id = entryId(relative);
        if (seen.has(id)) {
          context.logger.warn(`Duplication of the id page “${id}“ - File ${relative} missing`);
          continue;
        }
        seen.add(id);

        // The path from the root of the project, without `./`:: Astro is building imports on it
        // compiled MDX module(`content-modules.mjs`).
        const filePath = join(options.base, relative).replace(/^\.\//, "");

        let source: string;
        try {
          source = readFileSync(join(dir, relative), "utf8");
        } catch (error) {
          context.logger.warn(`Could not read ${relative}: ${(error as Error).message}`);
          continue;
        }

        const { data, body } = parseFrontmatterLoose(source);

        try {
          const parsed = await context.parseData({
            id,
            // `title` file name: page without hat should not
            // Drop the assembly, it’ll just come out with a technical title.
            data: { title: id, ...normalizeFrontmatter(data) },
            filePath,
          });

          context.store.set({
            id,
            data: parsed,
            body,
            filePath,
            digest: context.generateDigest(`${LOADER_VERSION}\n${source}`),
            deferredRender: true,
          });
        } catch (error) {
          context.logger.warn(`Page ${relative} missing: ${(error as Error).message}`);
        }
      }

      context.logger.info(`The components are downloaded: ${seen.size}`);
    },
  };
}
