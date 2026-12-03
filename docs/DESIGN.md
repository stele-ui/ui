# Stele UI design system

The implementation lives in [theme.css](../packages/stele-ui/src/styles/theme.css). This guide explains how the tokens work together.

## 1. Principles

- Use grayscale steps, 1px borders, and font weight to define hierarchy.
- Use shadows for floating content such as dialogs and menus. Cards, buttons, and fields use borders and surface colors.
- Reserve corner radii of 2px for tags, 4px for controls and cards, and 6px for larger surfaces.
- Keep text at or above 14px. Use uppercase and letter spacing for technical labels.
- Pair status color with an icon or text.

## 2. Color

| Token | Light | Dark | Purpose |
| --- | --- | --- | --- |
| `--background` | `#f5f5f7` | `#1a1a1c` | Page surface |
| `--foreground` | `#111111` | `#eaeaea` | Main text |
| `--card` | `#ffffff` | `#232326` | Card surface |
| `--surface` | `#fafafa` | `#27272b` | Inset surface |
| `--muted-foreground` | `#666666` | `#a8a8ad` | Secondary text |
| `--border` | `#e0e0e0` | `#3a3a3f` | Border |
| `--border-hover` | `#cfcfcf` | `#4c4c52` | Hovered border |
| `--success` | `#17702f` | `#4ac26b` | Success |
| `--warning` | `#855a00` | `#d29922` | Warning |
| `--danger` | `#b42318` | `#ff7b72` | Error |

Dark surfaces rise from page background through cards, inset surfaces, and announcement banners. Use the paired foreground token for text on each surface.

### Component colors

| Token | Source and use |
| --- | --- |
| `--popover` | Card color for floating surfaces |
| `--input` | Border color for form controls |
| `--overlay` | Translucent dimming behind a modal |
| `--primary` | Foreground color used for the main action surface |
| `--secondary` | Muted color used for secondary actions |
| `--destructive` | Danger color used for destructive actions |

Status and syntax colors draw from the GitHub palettes. The light success and warning text and dark secondary text were adjusted to meet contrast on tinted surfaces.

### Code and syntax highlighting

The `--code-*` tokens define the code surface and its syntax palette. The light theme uses a light surface and dark text. The dark theme reverses the relative brightness. Both palettes share eight syntax roles for keywords, strings, numbers, comments, functions, attributes, tags, and types. The library's `CodeBlock` and documentation previews use the same tokens.

Run `pnpm check:contrast` to validate text against a 4.5:1 minimum and focus indicators against 3:1 in both themes.

## 3. Typography

| Role | Font and size | Details |
| --- | --- | --- |
| Body | Inter, 14px | Weight 400, line height 1.5 |
| Headings | Inter, by level | Weight 700, negative letter spacing |
| Card titles and buttons | Inter, 14px | Weight 700 |
| Technical labels | JetBrains Mono Nerd Font, 14px | Uppercase, `0.06em` letter spacing |
| Code and tabular numbers | JetBrains Mono Nerd Font | Tabular numbers use `mono` |

Both `text-xs` and `text-sm` resolve to 14px. The root font size remains 16px for the rem scale. Prose `h3` uses the shared `--text-h3` token at 17px. Keep table headings at 14px. Packaged fonts are distributed under SIL OFL 1.1.

Use container queries where a component responds to the width of its parent. For example, `Alert` and `Banner` can move actions below the text in a narrow column.

## 4. Dimensions

| Token or utility | Value |
| --- | --- |
| Compact, default, and large controls | 28px, 36px, and 44px |
| Compact icon button | 32px |
| Sticky header | 56px |
| Corner radii | 2px, 4px, and 6px |
| Page container | Up to 1440px with 10px horizontal padding |

## 5. Motion and stacking

Use the fast, base, and slow duration tokens. Transition color, opacity, or transforms explicitly. Honor `prefers-reduced-motion` by removing spatial transitions and preserving state feedback.

Use the layer tokens for the header, sidebar, scrim, overlay, popover, tooltip, and toast. Keep a component's own layering local.

## 6. Focus and accessibility

- Use native interactive elements and the shared `:focus-visible` outline. Preserve the 2px outline and offset where possible.
- Keep keyboard navigation and focus behavior supplied by accessible primitives.
- Give controls accessible names and supplement status colors with text or icons.

## 7. Shared utilities

| Utility | Purpose |
| --- | --- |
| `plate-grid` | Grid background with a 22px step |
| `hairline` | 1px divider |
| `label-mono` | Uppercase technical label |
| `mono` | Aligned tabular digits |
| `no-scrollbar` | Hide a scrollbar |
| `clamp-2`, `clamp-3` | Limit text to two or three lines |

## 8. Component styles

`Typography` and `typographyClass` provide prose styles. `DataTable` uses responsive Tailwind variants, and `CodeBlock` uses the shared code tokens.
