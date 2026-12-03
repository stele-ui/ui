/* ════════════════════════════════════════════════════════════════════════════
   The diameter of the ADRES is from toKENS, not from HEX

   `<meta name="theme-color">` must match the interface background, otherwise
   The address line “disperses“ with the topic `lib/site.ts` Two
   Hex-literal(`#f5f5f7` / `#1a1a1c`) - Copy values `theme.css`, which
   “The only thing that is out of date is the palitre and the rule is “the only one that is out of the question.“
   The color source is the currents.“

   Now `theme.css` read at assembly via `?raw`: Vite input text
   file in the gang, so no `node:fs` (he cannot be dragged into the count of the pre-render and
   to customer gangs) and no fragile routes from `import.meta.url` Not here.
   If the token is renamed, the assembly will fall with an obvious mistake - better than silently
   An old color.

   Value from `:root` - state to JS and without JS (light theme: class) `.dark`
   The dark step is a travesty `syncThemeColor()`
   from `lib/theme.ts`.

   File server in meaning: only imports `BaseLayout.astro`.
   ════════════════════════════════════════════════════════════════════════════ */

import themeCss from "../../../../packages/stele-ui/src/styles/theme.css?raw";

/** Value `--background` from the block of currents `theme.css`. */
function backgroundToken(selector: ":root" | ".dark"): string {
  const escaped = selector.replace(/\./g, "\\.");
  const block = themeCss.match(new RegExp(`(?:^|\\n)${escaped}\\s*\\{([^}]*)\\}`))?.[1];
  const value = block?.match(/--background:\s*([^;]+);/)?.[1]?.trim();

  if (!value) {
    throw new Error(
      `[stele-ui docs]:: Packages/stel-ui/src/styles/them.css do not --background for “${selector}»`,
    );
  }
  return value;
}

/** The light theme background is the default value for `meta[name=theme-color]`. */
export const THEME_COLOR_LIGHT = backgroundToken(":root");

/**
 * Dark theme background. Not used in markings (the theme is painted by a script from
 * (identified current) but read on assembly: if block `.dark` loses
 * `--background`, the doc will fall here, not give the unread page.
 */
export const THEME_COLOR_DARK = backgroundToken(".dark");
