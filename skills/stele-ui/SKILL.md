---
name: stele-ui
description: Use Stele UI to build SolidJS interfaces with Tailwind CSS v4. Covers installation, theme tokens, component selection, public exports, composition, and accessibility.
---

# Stele UI

Stele UI is a monochrome SolidJS UI kit for forms, menus, tables, dashboards, and conversational interfaces. It uses Kobalte for interaction primitives and Lucide for icons. Its theme includes Inter, JetBrains Mono Nerd Font, 1px borders, and a 14px minimum font size.

## Install

Check the application's dependencies before changing anything. Use the [installation instructions](../../README.md#installation) to install `@stele-ui/ui` with the project’s package manager. Within the kit's monorepo, the documentation already uses `workspace:*`.

The library targets SolidJS 1.9 and Tailwind CSS v4. Use a Solid-aware JSX build. Follow the user's instructions before changing dependencies.

## Configure Tailwind

In the application's main stylesheet:

```css
@import "tailwindcss";
@import "@stele-ui/ui/theme.css";

@source "../node_modules/@stele-ui/ui/src";
```

The `@source` path is relative to that stylesheet. It makes Tailwind include classes from the kit. Import `@stele-ui/ui/fonts.css` to use the packaged fonts. Alternatively, `@stele-ui/ui/index.css` includes Tailwind and the kit's theme and source configuration.

The package exports Solid source through the `solid` condition and compiled ES modules through the default entry point. Solid-aware bundlers can select the appropriate source for SSR and client builds.

## Use components

Import named exports from `@stele-ui/ui`. Verify each export in [reference.md](./reference.md) and follow its linked component page for props and keyboard behavior.

```tsx
import { Button, Card, CardContent, CardHeader, CardTitle } from "@stele-ui/ui";

export function SettingsCard() {
  return (
    <Card variant="bordered">
      <CardHeader>
        <CardTitle>Project settings</CardTitle>
      </CardHeader>
      <CardContent>
        <Button variant="primary">Save changes</Button>
      </CardContent>
    </Card>
  );
}
```

## Component groups

| Group | Components |
| --- | --- |
| Foundation | `button`, `card` |
| Forms & Inputs | `input`, `textarea`, `field`, `label`, `checkbox`, `radio-group`, `switch`, `select`, `native-select`, `combobox`, `slider`, `input-otp`, `input-group`, `calendar`, `date-picker`, `toggle`, `toggle-group`, `button-group` |
| Overlays & Menus | `dialog`, `alert-dialog`, `sheet`, `drawer`, `popover`, `tooltip`, `hover-card`, `dropdown-menu`, `context-menu`, `menubar`, `command` |
| Navigation & Layout | `tabs`, `breadcrumb`, `pagination`, `navigation-menu`, `sidebar`, `accordion`, `collapsible`, `scroll-area`, `resizable`, `aspect-ratio`, `separator`, `direction`, `typography`, `item`, `container`, `stack`, `section`, `page-header`, `theme-provider` |
| Data Display | `table`, `data-table`, `badge`, `avatar`, `chart`, `carousel`, `code-block`, `kbd`, `tag`, `stat`, `timeline`, `description-list` |
| Feedback & Status | `alert`, `empty`, `progress`, `skeleton`, `spinner`, `toast`, `meter`, `status-dot`, `callout`, `banner` |
| AI & Conversation | `attachment`, `bubble`, `marker`, `message`, `message-scroller`, `trace`, `questionnaire`, `typing-indicator`, `prompt-input` |

If a component has no exported implementation, explain the gap and use existing components where possible.

## Theme tokens

Set `.dark` on `<html>` for the dark palette. Override variables after importing the theme when adapting it to an application.

```css
:root {
  --primary: #111111;
  --primary-foreground: #ffffff;
}

.dark {
  --primary: #eaeaea;
  --primary-foreground: #1a1a1c;
}
```

| Use | Classes or tokens |
| --- | --- |
| Page and card surfaces | `bg-background`, `bg-card`, `bg-surface` |
| Popover surfaces | `bg-popover`, `text-popover-foreground`, `shadow-popover` |
| Text and quiet surfaces | `text-foreground`, `text-muted-foreground`, `bg-muted` |
| Borders and focus | `border-border`, `border-input`, `ring-ring` |
| Actions | `bg-primary`, `bg-secondary`, `bg-destructive` and their foreground tokens |
| Status | `text-success`, `text-warning`, `text-danger` |
| Type | `text-sm`, `text-xs`, `label-mono`, `mono` |

Both `text-sm` and `text-xs` resolve to 14px. Use `label-mono` for compact technical labels and `mono` for tabular numbers. Select component variants and existing semantic classes before overriding a theme token.

## Compose Solid components

- Select the documented variant and size. Pass layout changes through `class` and avoid relying on generated class strings.
- Import the documented parts of each composite family. For example, use `DialogTrigger` with `Dialog` and `DialogContent`.
- Use `Field` to connect form labels, descriptions, and error messages to controls. Match the component's documented controlled props and change handler.
- Pass controlled values through Solid signals, use `class` in JSX, and prefer `Show` or `For` for conditional rendering or iteration.
- Preserve the component's `data-slot` attributes and accessible names if extending its wrapper.

The [form](./examples/form.tsx), [dialog](./examples/dialog.tsx), and [table](./examples/table.tsx) examples show the corresponding public APIs.

## Accessibility checklist

- Give each control an accessible name. Icon-only controls need a label, and decorative icons use `aria-hidden="true"`.
- Keep keyboard navigation and focus restoration intact for overlays. Test Escape and the intended arrow-key behavior.
- Keep the shared focus indicator visible. Pair status colors with text or icons and check both themes.
- Use `aria-busy` for in-progress operations and expose invalid state and error messages to assistive technology.
- Verify exports in the [reference](./reference.md) and apply the [development contract](../../CONTRACT.md) and [design system](../../docs/DESIGN.md).
