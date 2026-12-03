/**
 * TOPIC: LIGHT / DOWN
 * ────────────────────────────────────────────────────────────────────────────
 * Rule one: the theme is class `.dark` as at `<html>`None `data-theme` and
 * you’re not going to be able to get a copy of the duplicates, or else you’ll be going `dark:`-Tailwind alternatives.
 *
 * Script applies to the first drawing (line in the `<head>`), The following are the following:
 * There’s no light topic when you load dark, but here it’s the same logic for
 * Solid Island Switch: One source of truth, two entry points.
 *
 * The key to the storage is taken from the library(`THEME_STORAGE_KEY` from `theme-provider.tsx`),
 * It doesn’t start: if the reader puts the docs in his project `<ThemeProvider>`
 * With the same key, the choice of theme will come up, not be lost
 * The key is the key that is used in the assembly.
 */

import { THEME_STORAGE_KEY } from "@stele-ui/ui";

export type Theme = "light" | "dark";

export { THEME_STORAGE_KEY };

/**
 * Bootstrap script of the topic `<head>` through `set:html`,
 * Therefore, it is obliged to be self-sufficient (no imports) and not to fall:
 * LocalStorage in private mode leaves an exception.
 */
export const THEME_BOOTSTRAP = `(() => {
  var KEY = ${JSON.stringify(THEME_STORAGE_KEY)};
  var root = document.documentElement;
  var media = window.matchMedia("(prefers-color-scheme: dark)");
  try {
    var stored = localStorage.getItem(KEY);
    var dark = stored === "dark" || stored === "light" ? stored === "dark" : media.matches;
    root.classList.toggle("dark", dark);
    root.style.colorScheme = dark ? "dark" : "light";
  } catch (error) {
    root.classList.toggle("dark", media.matches);
  }
  var meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    var bg = getComputedStyle(root).getPropertyValue("--background").trim();
    if (bg) meta.setAttribute("content", bg);
  }
})();`;

/** Current theme by class at `<html>`; watering is always valid. */
export function currentTheme(): Theme {
  if (typeof document === "undefined") return "light";
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

/**
 * Beautys the address line to the calculated line `--background`.
 *
 * `meta[name=theme-color]` only describes default status
 * (`:root`, When the user chooses the subject himself, `media` query
 * The browser about his choice doesn’t know and the address line would stay bright on
 * So the value is taken from the current, not from the markings.
 */
export function syncThemeColor(): void {
  if (typeof document === "undefined") return;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (!meta) return;

  const background = getComputedStyle(document.documentElement)
    .getPropertyValue("--background")
    .trim();
  if (background) meta.setAttribute("content", background);
}

/** Using the topic and remembering the choice, the errors of the vault are deliberately ignored. */
export function applyTheme(theme: Theme): void {
  const root = document.documentElement;
  root.classList.toggle("dark", theme === "dark");
  root.style.colorScheme = theme;
  syncThemeColor();
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Private mode or storage ban: subject lives before rebooting.
  }
}
