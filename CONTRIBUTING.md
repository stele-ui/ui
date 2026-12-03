# Contributing to Stele UI

The repository contains the component library, documentation site, and public agent skill. Read the [development contract](./CONTRACT.md) and review the [Button](./packages/stele-ui/src/components/ui/button.tsx) and [Card](./packages/stele-ui/src/components/ui/card.tsx) implementations before changing a component.

## Development setup

```bash
pnpm install --frozen-lockfile
pnpm dev
pnpm test
pnpm gen
```

Use the pnpm version pinned in `package.json`. The documentation website runs at `http://localhost:4321`.

### Test a local package archive

Run these commands from the repository root after installing the workspace dependencies.

```bash
pnpm build
pnpm -C packages/stele-ui pack
```

In a separate SolidJS application, pass the path to the generated `.tgz` file to `npm install` or `pnpm add`.

## Component changes

1. Check the component ID and group in `tools/manifest.json`.
2. Include the implementation, tests, component page, and live demo. See [the file layout](./CONTRACT.md#2-repository-structure).
3. Use idiomatic Solid JSX, `splitProps`, `cva`, and `data-slot`. Pass the consumer's `class` last to `cn()`.
4. Document the API, keyboard behavior, and states. Include the front matter defined in the contract.
5. Regenerate the barrel and registry with `pnpm gen`. Coordinate shared token, configuration, and dependency changes with the maintainer.

```bash
pnpm check && pnpm typecheck && pnpm test
pnpm build && pnpm build:docs && pnpm check:package
node skills/stele-ui/scripts/build-reference.mjs --check
```

## Pull requests

Branch from `main` and keep each change focused. Describe what changed and which checks you ran. Include screenshots for visual changes, including dark mode when relevant.

## Publishing to npm

Build and check the package before the first release. A maintainer can publish the first version of `@stele-ui/ui` from `packages/stele-ui/` with 2FA enabled. Then register the GitHub Actions workflow `publish.yml` in the npm package settings under Trusted Publishing for the `stele-ui/ui` repository. Enable the `npm publish` action in the trusted publisher settings.

For subsequent releases, push a `v<version>` tag. The workflow verifies the package version, runs the checks, builds the package, and publishes it to npm.

## License

Contributions use the repository's [MIT license](./LICENSE). The font files are licensed under SIL OFL 1.1.
