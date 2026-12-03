# Stele UI documentation

The documentation site uses Astro 7, SolidJS, and Tailwind CSS v4. It builds from the library's source, so compiling the npm package first is unnecessary.

## Commands

| Command | Purpose |
| --- | --- |
| `pnpm dev` | Start the documentation server on port 4321 |
| `pnpm build:docs` | Build to `apps/docs/dist` |
| `pnpm --filter @stele-ui/docs preview` | Preview the site build |
| `pnpm --filter @stele-ui/docs typecheck` | Type-check Astro, Solid, and content |
| `pnpm gen` | Generate component exports, the registry, and navigation data |
| `pnpm check:i18n --built` | Verify English pages and preserved `/en/` routes |

## Content and navigation

Component pages live under `src/content/components/`. Add an MDX file for the component and a matching demo under `src/demos/`:

```mdx
<Preview client:only="solid" name="button" />
```

The preview loads its Solid demo lazily and reads the same source through a raw Vite import. It exposes Preview and Code tabs, a copy action, and a retry path for failed demos.

The registry drives navigation and search. Links use the configured deployment base. A component without an MDX page receives a status label until its documentation is available.

The site uses one English component collection. Existing `/en/` paths render the same content and link to the canonical unprefixed page in their metadata.

## Build integration

- `plugins/mdx-content.ts` normalizes front matter and supplies the virtual imports needed by the preview.
- `plugins/kit-deps.ts` resolves transitive library dependencies isolated by pnpm.
- `src/loaders/docs-loader.ts` validates component entries and defers MDX rendering so the renderer can inject components.
- The Astro configuration points `@stele-ui/ui` at the package's Solid source.

The inline theme script reads the shared `stele-theme` key, falls back to the system preference, and sets `.dark` before the page paints.

## Deployment

The GitHub Actions workflow builds and deploys to Pages. Set the repository's Pages source to **GitHub Actions**. The workflow takes the site origin and base path from the Pages configuration. Override them through the repository's `DOCS_SITE` and `DOCS_BASE` variables if needed.

```bash
DOCS_SITE=https://stele-ui.github.io DOCS_BASE=/ui pnpm build:docs
DOCS_SITE=https://docs.example.com DOCS_BASE=/ pnpm build:docs
```

For branch-based hosting, run the manual deployment script from the product root. Use `--dry-run` to build without publishing.

```bash
bash apps/docs/scripts/deploy-pages.sh --dry-run
```

Astro generates canonical URLs, the sitemap, robots directives, and structured metadata from the configured address. The sitemap indexes the canonical English routes.

## Social cards

Regenerate `public/og.png` and `public/og-dark.png` by running `node apps/docs/scripts/make-og.mjs` from the appropriate repository root. The script uses a Chromium-compatible browser. Set `CHROME` to its executable to override detection.
