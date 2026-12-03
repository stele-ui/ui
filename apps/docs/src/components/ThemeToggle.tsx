import { createSignal, onCleanup, onMount, Show, type JSX } from "solid-js";

import { Moon, Sun } from "lucide-solid";

import { cn } from "@stele-ui/ui";

import { currentLocale, translate, type Locale, type UiKey } from "../lib/i18n";
import { applyTheme, currentTheme, THEME_STORAGE_KEY, type Theme } from "../lib/theme";

/* ────────────────────────────────────────────────────────────────────────────
   THE TOMATIC REPLACEMENT

   Class `.dark` He’s already standing on `<html>`: he’s posted online script in `<head>`
   The island only reads the actual state -- that’s why
   SSR and client are consistent and no flashes are bright.

   The button click memorizes the choice in localStorage; as long as there is no choice, the theme
   follows the system (or(`prefers-color-scheme`) Sign the button — in the language
   Pages (prop `locale`).
   ──────────────────────────────────────────────────────────────────────────── */

const STORAGE_KEY = THEME_STORAGE_KEY;

function storedTheme(): Theme | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === "dark" || value === "light" ? value : null;
  } catch {
    return null;
  }
}

export type ThemeToggleProps = {
  locale: Locale;
  class?: string;
};

export function ThemeToggle(props: ThemeToggleProps): JSX.Element {
  // The DOM server does not have a “light“ starter, and the real topic is read on the installation.
  const [theme, setTheme] = createSignal<Theme>("light");
  /* Pip language, but 404 (one document in two languages) `<html lang>`
     The signature of the button must match the script. */
  const [locale, setLocale] = createSignal(props.locale);
  const t = (key: UiKey) => translate(locale(), key);

  onMount(() => {
    setTheme(currentTheme());
    setLocale(currentLocale());

    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onSystemChange = (event: MediaQueryListEvent) => {
      if (storedTheme() !== null) return; // The user chose the subject — the system is not a decree.
      const next: Theme = event.matches ? "dark" : "light";
      setTheme(next);
      applyTheme(next);
    };

    media.addEventListener("change", onSystemChange);
    onCleanup(() => media.removeEventListener("change", onSystemChange));
  });

  const toggle = () => {
    const next: Theme = theme() === "dark" ? "light" : "dark";
    setTheme(next);
    applyTheme(next);
  };

  const label = () => (theme() === "dark" ? t("theme.toLight") : t("theme.toDark"));

  return (
    <button
      type="button"
      data-slot="theme-toggle"
      class={cn("icon-btn", props.class)}
      onClick={toggle}
      aria-label={label()}
      title={label()}
      aria-pressed={theme() === "dark"}
    >
      {/* Both icons in DOM: before hydration, the moon is visible, and then the actual topic.
          CSS-shift excludes the difference between server and client markings. */}
      <Show when={theme() === "dark"} fallback={<Moon class="size-4" aria-hidden="true" />}>
        <Sun class="size-4" aria-hidden="true" />
      </Show>
    </button>
  );
}
