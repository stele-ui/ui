# Stele UI

A monochrome UI kit for SolidJS and Tailwind CSS v4. Stele UI provides 81 components, including form controls, menus, data tables, and building blocks for conversational interfaces. It uses [Kobalte](https://kobalte.dev) for accessible interactions and [Lucide](https://lucide.dev) for icons.

The design uses a grayscale palette, 1px borders, and 2px or 4px corner radii. Inter is used for interface text and JetBrains Mono Nerd Font for technical labels. The base and minimum font size is 14px. Status colors have a text or icon counterpart.

## Installation

Stele UI targets SolidJS 1.9 and Tailwind CSS v4. Install the published package from your application directory:

```bash
pnpm add @stele-ui/ui
```

To try the library before its first npm release or test changes from source, build a local archive from the repository root:

```bash
pnpm install --frozen-lockfile
pnpm build
pnpm -C packages/stele-ui pack
```

From your application directory, install the archive. The example assumes you cloned the repository as `stele-ui` next to your application.

```bash
pnpm add "../stele-ui/packages/stele-ui/stele-ui-ui-0.1.0.tgz"
```

### Configure Tailwind CSS v4

Import the theme after Tailwind in your main stylesheet. Tailwind resolves `@source` relative to the stylesheet.

```css
/* src/app.css */
@import "tailwindcss";
@import "@stele-ui/ui/theme.css";

@source "../node_modules/@stele-ui/ui/src";
```

The packaged fonts are available as a separate import. You can also import the combined stylesheet, which includes Tailwind and the component source path.

```css
@import "@stele-ui/ui/fonts.css";
```

```css
@import "@stele-ui/ui/index.css";
```

The package supplies source through the `solid` export condition and compiled JavaScript through the default entry point. Solid-aware bundlers can compile the source for browser or SSR targets, including in Astro.

### First component

```tsx
import { Button, Card, CardHeader, CardTitle, CardContent } from "@stele-ui/ui";

export function SaveCard() {
  return (
    <Card variant="bordered">
      <CardHeader>
        <CardTitle>Draft</CardTitle>
      </CardHeader>
      <CardContent class="flex items-center justify-between gap-4">
        <p class="text-sm text-muted-foreground">Changes are saved locally.</p>
        <Button variant="primary">Publish</Button>
      </CardContent>
    </Card>
  );
}
```

## Documentation

- The [documentation site source](./apps/docs/) includes live examples, API references, and accessibility guidance. Run `pnpm dev` to open it at `http://localhost:4321`.
- Add the [Stele UI skill](./skills/stele-ui/README.md) to a compatible coding agent and ask it to compose a landing page, form, or dashboard. The skill includes working examples and a [reference of public exports](./skills/stele-ui/reference.md).
- The [development contract](./CONTRACT.md) and [design system](./docs/DESIGN.md) describe the implementation and token conventions.

## Components

The [registry](./registry.json) records the current catalog, component status, and exports.

| Component | Group |
| --- | --- |
| `button` | Foundation |
| `card` | Foundation |
| `button-group` | Forms & Inputs |
| `calendar` | Forms & Inputs |
| `checkbox` | Forms & Inputs |
| `combobox` | Forms & Inputs |
| `date-picker` | Forms & Inputs |
| `field` | Forms & Inputs |
| `input` | Forms & Inputs |
| `input-group` | Forms & Inputs |
| `input-otp` | Forms & Inputs |
| `label` | Forms & Inputs |
| `native-select` | Forms & Inputs |
| `radio-group` | Forms & Inputs |
| `select` | Forms & Inputs |
| `slider` | Forms & Inputs |
| `switch` | Forms & Inputs |
| `textarea` | Forms & Inputs |
| `toggle` | Forms & Inputs |
| `toggle-group` | Forms & Inputs |
| `alert-dialog` | Overlays & Menus |
| `command` | Overlays & Menus |
| `context-menu` | Overlays & Menus |
| `dialog` | Overlays & Menus |
| `drawer` | Overlays & Menus |
| `dropdown-menu` | Overlays & Menus |
| `hover-card` | Overlays & Menus |
| `menubar` | Overlays & Menus |
| `popover` | Overlays & Menus |
| `sheet` | Overlays & Menus |
| `tooltip` | Overlays & Menus |
| `accordion` | Navigation & Layout |
| `aspect-ratio` | Navigation & Layout |
| `breadcrumb` | Navigation & Layout |
| `collapsible` | Navigation & Layout |
| `container` | Navigation & Layout |
| `direction` | Navigation & Layout |
| `item` | Navigation & Layout |
| `navigation-menu` | Navigation & Layout |
| `page-header` | Navigation & Layout |
| `pagination` | Navigation & Layout |
| `resizable` | Navigation & Layout |
| `scroll-area` | Navigation & Layout |
| `section` | Navigation & Layout |
| `separator` | Navigation & Layout |
| `sidebar` | Navigation & Layout |
| `stack` | Navigation & Layout |
| `tabs` | Navigation & Layout |
| `theme-provider` | Navigation & Layout |
| `typography` | Navigation & Layout |
| `avatar` | Data Display |
| `badge` | Data Display |
| `carousel` | Data Display |
| `chart` | Data Display |
| `code-block` | Data Display |
| `data-table` | Data Display |
| `description-list` | Data Display |
| `kbd` | Data Display |
| `stat` | Data Display |
| `table` | Data Display |
| `tag` | Data Display |
| `timeline` | Data Display |
| `alert` | Feedback & Status |
| `banner` | Feedback & Status |
| `callout` | Feedback & Status |
| `empty` | Feedback & Status |
| `meter` | Feedback & Status |
| `progress` | Feedback & Status |
| `skeleton` | Feedback & Status |
| `spinner` | Feedback & Status |
| `status-dot` | Feedback & Status |
| `toast` | Feedback & Status |
| `attachment` | AI & Conversation |
| `bubble` | AI & Conversation |
| `marker` | AI & Conversation |
| `message` | AI & Conversation |
| `message-scroller` | AI & Conversation |
| `prompt-input` | AI & Conversation |
| `questionnaire` | AI & Conversation |
| `trace` | AI & Conversation |
| `typing-indicator` | AI & Conversation |

Composite components use family-prefixed exports such as `Dialog`, `DialogTrigger`, `DialogContent`, `DialogHeader`, and `DialogTitle`. Their parts expose `data-slot` attributes for styling and tests.

## Theming

The values in [`theme.css`](./packages/stele-ui/src/styles/theme.css) are available as CSS custom properties.

| Tokens | Role |
| --- | --- |
| `--background`, `--foreground` | Page background and text |
| `--card`, `--popover`, `--surface` | Cards, overlays, and inset surfaces |
| `--muted`, `--muted-foreground` | Muted surfaces and secondary text |
| `--accent` | Hovered rows and menu items |
| `--border`, `--border-hover`, `--input` | Borders and input outlines |
| `--primary`, `--secondary`, `--destructive` | Action colors |
| `--success`, `--warning`, `--danger` | Status colors |

Add `.dark` to `<html>` to switch palettes. Override variables after importing the theme to customize it.

```css
:root {
  --primary: #111111;
  --radius-md: 4px;
}

.dark {
  --primary: #eaeaea;
  --primary-foreground: #1a1a1c;
}
```

Both `text-sm` and `text-xs` resolve to 14px. Use `label-mono` for uppercase technical labels with letter spacing and `mono` for tabular numbers.

## Accessibility

- Kobalte primitives provide keyboard navigation, focus trapping and restoration, Escape handling, and ARIA states.
- Focusable controls share the `:focus-visible` outline. Give icon-only buttons an accessible name and hide decorative icons with `aria-hidden="true"`.
- Status indicators pair color with text or icons. The token checks validate contrast in both themes.
- Reduced-motion preferences suppress spatial animation while preserving color and opacity feedback.

## Development

```bash
pnpm install --frozen-lockfile
pnpm dev
pnpm check && pnpm typecheck && pnpm test
pnpm build && pnpm build:docs && pnpm check:package
```

See [Contributing](./CONTRIBUTING.md) for the development and release workflow.

## Roadmap

The current release is 0.1.0. Version 1.0 is planned around a stable public API and semantic versioning. The library remains on SolidJS 1.9 and Kobalte 0.13 until its Astro, Vite, form, layout, and table dependencies support a coordinated Solid 2 migration.

## License and credits

The code is licensed under [MIT](./LICENSE). Maintain the copyright and license notices when redistributing it.

- [shadcn/ui](https://ui.shadcn.com) informed component composition.
- [Kobalte](https://kobalte.dev) provides accessible Solid primitives.
- [Lucide](https://lucide.dev) provides icons.
- [Tailwind CSS](https://tailwindcss.com) provides utility classes and theme integration.
- [Corvu](https://corvu.dev) provides drawer, OTP, and resizable primitives.
- [TanStack Table](https://tanstack.com/table) and [Embla Carousel](https://www.embla-carousel.com) power the corresponding components.
- [Inter](https://rsms.me/inter/) and [JetBrains Mono](https://www.jetbrains.com/lp/mono/) are distributed under SIL Open Font License 1.1.
