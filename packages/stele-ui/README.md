# @stele-ui/ui

A monochrome UI kit for SolidJS and Tailwind CSS v4. [Kobalte](https://kobalte.dev) supplies accessible interaction primitives and [Lucide](https://lucide.dev) supplies icons.

The interface uses a grayscale palette, 1px borders, 2px and 4px radii, and a 14px minimum font size. Inter is used for interface text and JetBrains Mono Nerd Font for technical labels.

## Installation

Run the command for your package manager from your SolidJS application directory.

```bash
npm install @stele-ui/ui
```

```bash
pnpm add @stele-ui/ui
```

In your main CSS file:

```css
@import "tailwindcss";
@import "@stele-ui/ui/theme.css";

@source "../node_modules/@stele-ui/ui/src";
```

The font files can be imported separately:

```css
@import "@stele-ui/ui/fonts.css";
```

## Usage

```tsx
import { Button, Card, CardContent, CardHeader, CardTitle } from "@stele-ui/ui";

export function Panel() {
  return (
    <Card variant="bordered">
      <CardHeader>
        <CardTitle>Project</CardTitle>
      </CardHeader>
      <CardContent>
        <Button variant="primary">Save</Button>
      </CardContent>
    </Card>
  );
}
```

## Theming

Override the CSS custom properties from the packaged theme after its import. Set the `.dark` class on `<html>` to enable the dark palette.

```css
:root {
  --primary: #0b5fff;
  --primary-foreground: #ffffff;
  --radius-md: 6px;
}
```

## Documentation and license

See the [repository](https://github.com/stele-ui/ui) for component API documentation and live examples. The package is licensed under [MIT](./LICENSE). The fonts are licensed under [SIL OFL 1.1](./src/fonts/LICENSE.txt).
