# Stele UI development contract

## 1. Scope

Stele UI is a monochrome SolidJS component library built with Tailwind CSS v4. The [registry](./registry.json) lists the available components. Use Lucide icons, Kobalte primitives where appropriate, and the [design system](./docs/DESIGN.md). The base and minimum font size is 14px. The package name is `@stele-ui/ui`.

## 2. Repository structure

| Path | Purpose |
| --- | --- |
| `packages/stele-ui/` | Library components, styles, tests, and npm packaging |
| `apps/docs/` | Astro site, MDX component references, and live examples |
| `skills/stele-ui/` | Agent skill, examples, and generated API reference |
| `tools/` | Component manifest, generators, and validation |
| `.github/workflows/` | CI, GitHub Pages, and npm releases |

Each component uses the following files with the same ID.

| Path | Purpose |
| --- | --- |
| `packages/stele-ui/src/components/ui/<id>.tsx` | Implementation |
| `packages/stele-ui/src/components/ui/<id>.test.tsx` | Tests |
| `apps/docs/src/content/components/<id>.mdx` | Component reference |
| `apps/docs/src/demos/<id>.tsx` | Live demo |

For a component split across files, the entry point is `<id>/index.tsx` and the test is `<id>/<id>.test.tsx`. Run `pnpm gen` to update the public barrel and registries.

## 3. Dependencies

| Package | Use |
| --- | --- |
| `@kobalte/core` | Accessible primitives for dialogs, menus, form controls, and other interactions |
| `@corvu/drawer` | Drawer primitive |
| `@corvu/otp-field` | One-time code input |
| `@corvu/resizable` | Resizable panels |
| `@internationalized/date` | Date handling for Calendar and Date Picker |
| `@tanstack/solid-table` | Data Table |
| `embla-carousel-solid` | Carousel |
| `lucide-solid` | Icons |
| `clsx` and `tailwind-merge` | Class composition with Tailwind merging |
| `class-variance-authority` | Component variants |
| `solid-js` | Peer dependency |

When a primitive is unavailable, implement the component with the expected ARIA semantics and keyboard behavior. Coordinate new dependencies with the maintainer.

### 3.1. Solid and Kobalte versions

The library uses Solid 1.9.20 and Kobalte 0.13.14. A Solid 2 migration requires compatible versions across the documentation, build tooling, and component primitives.

| Package | Solid version | Release date, where recorded |

| --- | --- | --- |
| `@astrojs/solid-js@7.1.6` | `solid-js@^1.9.13` | 2026-11-13 |
| `vite-plugin-solid` (stable) | `solid-js@^1.7.2` | — |
| `@corvu/*` | `solid-js@^1.8` | — |
| `@tanstack/solid-table` | `solid-js@>=1.3` | — |
| `embla-carousel-solid` | `solid-js@^1.0.0` | — |
| `lucide-solid` | `solid-js@^1.4.7` | — |

Solid 2 moves signals to `@solidjs/signals` and rendering to `@solidjs/web`. It removes the `solid-js/web` entry used by the current stack. Keep SolidJS and Kobalte on their current major versions until the ecosystem migration is ready.

## 4. Component implementation

Use `button.tsx` and `card.tsx` as references.

### 4.1. Component structure

```tsx
import { splitProps, type ComponentProps } from "solid-js";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

export const widgetVariants = cva("base classes", {
  variants: {
    variant: { default: "…", muted: "…" },
    size: { sm: "…", md: "…", lg: "…" },
  },
  defaultVariants: { variant: "default", size: "md" },
});

export type WidgetProps = ComponentProps<"div"> &
  VariantProps<typeof widgetVariants> & { class?: string };

export function Widget(props: WidgetProps) {
  const [local, rest] = splitProps(props, ["class", "variant", "size"]);
  return (
    <div
      data-slot="widget"
      class={cn(widgetVariants({ variant: local.variant, size: local.size }), local.class)}
      {...rest}
    />
  );
}
```

### 4.2. Conventions

- Use named exports. Documentation demos use a default export.
- Put the consumer's `class` last in `cn()`. Separate component-only props with `splitProps` and pass remaining element props through.
- Assign `data-slot` to the root and every public part. Prefix composite exports with the family name, such as `DialogTitle`.
- Accept `ref` as a regular Solid prop. Use native buttons and links for interactive elements.
- Use `lucide-solid` icons at `size-4` by default. Mark decorative icons with `aria-hidden="true"`.
- Represent visual variants as named variants. Reserve boolean props for independent states such as `disabled` and `invalid`.
- Use the existing color and typography tokens. Run the token, font, and contrast checks.

### 4.3. State attributes

| Attribute | Values | Source |
| --- | --- | --- |
| `data-slot` | `button`, `dialog-content`, and other part names | Component |
| `data-state` | `open`, `closed`, `checked`, `unchecked`, `on`, `off` | Kobalte |
| `data-disabled` | Present on disabled controls | Kobalte or component |
| `data-invalid` | Present on invalid controls | Kobalte or component |
| `data-placeholder` | Present for placeholder state | Kobalte |
| `aria-busy` | `true` | Component |

Use Tailwind state variants such as `data-[state=open]:bg-accent` and `aria-invalid:border-destructive`.

### 4.4. Motion and focus

Use `duration-fast`, `duration-base`, or `duration-slow` and transition specific properties. Use the base `:focus-visible` ring. Override it only where the element would otherwise obscure the outline.

## 5. Design tokens

See [theme.css](./packages/stele-ui/src/styles/theme.css) for values and [the design system](./docs/DESIGN.md) for usage.

- Use the semantic surface classes `bg-background`, `bg-card`, `bg-popover`, `bg-surface`, `bg-muted`, `bg-accent`, `bg-tag`, and `bg-banner` with their corresponding text colors.
- Use `border-border`, `border-border-hover`, and `border-input` for outlines. Use the primary, secondary, destructive, and status tokens for actions and feedback.
- Control heights are 28, 36, and 44px. The compact icon action is 32px, the header is 56px, and the page container is 1440px with 10px horizontal padding.
- Corner radii are 2, 4, and 6px. Use overlay and popover shadows only on floating surfaces.
- Global stacking uses `z-header`, `z-sidebar`, `z-scrim`, `z-overlay`, `z-popover`, `z-tooltip`, and `z-toast`. Local stacking inside a component may use a utility such as `z-10`.
- `text-sm` and `text-xs` resolve to 14px. Use `font-sans`, `font-mono`, `label-mono`, or `mono` for their intended roles.
- Shared utilities include `plate-grid`, `hairline`, `no-scrollbar`, `clamp-2`, and `clamp-3`.

## 6. Naming

Use kebab-case file names, PascalCase component names, `<family>Variants` for variant exports, and `<Family>Props` for props. Register component IDs and groups in `tools/manifest.json`.

## 7. Component documentation

### 7.1. Front matter

```mdx
---
title: Button
group: forms
description: Stele UI button with six variants, four sizes, a 36px default height, and 4px corners.
keywords: [button, solidjs button, tailwind button, stele ui]
status: stable
since: 0.1.0
---
```

Provide a title, group, description, three to eight keywords, and status. The groups are `foundation`, `forms`, `overlays`, `navigation`, `data`, `feedback`, and `ai`. Keep descriptions between 80 and 160 characters. Use `stable`, `beta`, or `experimental` and include `since` when known.

### 7.2. Page sections

```mdx
## Installation
## Usage
## Variants
## API
## Accessibility
```

Use `<Preview client:only="solid" name="button" />` to render the live example and its source. The name is the demo file name without the extension.

### 7.3. Demo

```tsx
import { Button } from "@stele-ui/ui";

export default function ButtonDemo() {
  return (
    <div class="flex flex-wrap items-center gap-2">
      <Button variant="primary">Save</Button>
      <Button variant="outline">Cancel</Button>
    </div>
  );
}
```

Import only the package's public API. Give examples realistic labels and enough context to run on their own.

## 8. Tests

Use Vitest, Solid Testing Library, and jsdom. Test the accessible role and name, the main interaction, disabled or invalid behavior where applicable, consumer classes, and arbitrary attributes. Query by role first. Use `data-slot` for component-specific checks and avoid testing the full generated class string.

## 9. Definition of done

Include the four files and a manifest entry. Generate the artifacts, validate front matter, verify both themes, and test keyboard interaction and focus.

```bash
pnpm gen
pnpm --filter @stele-ui/ui typecheck
pnpm --filter @stele-ui/ui test
pnpm check:tokens && pnpm check:fonts && pnpm check:contrast
pnpm build && pnpm build:docs && pnpm check:package
```

## 10. Shared files and code review

Coordinate changes to the theme, class helper, configuration, tooling, manifest, and dependencies with the maintainer. Use idiomatic Solid JSX and project tokens. Avoid React APIs, `transition-all`, inline color and font-size declarations, and `!important`. Keep unfinished components out of the public interface and move reusable implementation logic into an appropriate shared primitive.
