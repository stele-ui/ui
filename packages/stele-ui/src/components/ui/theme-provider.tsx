import {
  createContext,
  createSignal,
  onCleanup,
  onMount,
  Show,
  splitProps,
  useContext,
  type Accessor,
  type ComponentProps,
} from "solid-js";
import { Moon, Sun } from "lucide-solid";
import { cn } from "../../lib/cn";

/** User selection: specific theme or follow the system. */
export type Theme = "light" | "dark" | "system";
/** The actual topic used is “system free“. */
export type ResolvedTheme = "light" | "dark";

export const THEME_STORAGE_KEY = "stele-theme";

type ThemeContextValue = {
  theme: Accessor<Theme>;
  resolvedTheme: Accessor<ResolvedTheme>;
  setTheme: (theme: Theme) => void;
  toggle: () => void;
};

const ThemeContext = createContext<ThemeContextValue>();

/** System theme: Outside the browser is bright: SSR does not know about user settings. */
function systemTheme(): ResolvedTheme {
  if (typeof window === "undefined" || !window.matchMedia) return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

/**
 * `<meta name="theme-color">` from the calculated `--background`,
 * Not from the hex in the code: the subject is the only source of truth about the background, and at the
 * The current change is not separated by the interface.
 */
function syncThemeColor(): void {
  if (typeof document === "undefined") return;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (!meta) return;

  const background = getComputedStyle(document.documentElement)
    .getPropertyValue("--background")
    .trim();

  // The stiles are not yet loaded (inline script in <head>) - Don’t touch meta,
  // I don’t want to write down a blank value.
  if (background) meta.setAttribute("content", background);
}

/** The online script before the first drawing: otherwise the dark theme “blows up“ lightly. */
function themeInitScript(storageKey: string, fallback: Theme): string {
  // In SSR, the HTML parser reads the content of the script before JS, so there is little JSON screen.
  const keyJson = JSON.stringify(storageKey).replace(/</g, "\\u003c");
  const fallbackJson = JSON.stringify(fallback).replace(/</g, "\\u003c");
  return `(function(){try{var k=${keyJson};var f=${fallbackJson};var s=localStorage.getItem(k)||f;var m=window.matchMedia("(prefers-color-scheme: dark)").matches;var d=s==="dark"||(s!=="light"&&m);document.documentElement.classList.toggle("dark",d);var t=document.querySelector('meta[name="theme-color"]');if(t){var c=getComputedStyle(document.documentElement).getPropertyValue("--background").trim();if(c)t.setAttribute("content",c);}}catch(e){}})();`;
}

export type ThemeProviderProps = ComponentProps<"div"> & {
  /** The subject is if the vault is empty. The default is the same as the system. */
  defaultTheme?: Theme;
  /** LocalStorage Key. */
  storageKey?: string;
  /** Content `<noscript>`- No warning required - the subject works without JS. */
  class?: string;
};

/**
 * Dark topic through class `.dark` as at `<html>` - same solo that
 * in `theme.css` (`@custom-variant dark (&:is(.dark *))`).
 *
 * Working arrangements:
 * 1. SSR provides an online script **up to** First drawing: class to be taken from
 *    `localStorage`, or from `prefers-color-scheme` - no flash;
 * 2. The provider reads the same meaning in context and listens to the system as long as
 *    Mode selected `system`;
 * 3. `setTheme` writes a choice to `localStorage` and update `theme-color`.
 *
 * @example
 * ```tsx
 * <ThemeProvider defaultTheme="system">
 *   <App />
 * </ThemeProvider>
 * ```
 */
export function ThemeProvider(props: ThemeProviderProps) {
  const [local, rest] = splitProps(props, ["children", "defaultTheme", "storageKey", "class"]);

  const storageKey = () => local.storageKey ?? THEME_STORAGE_KEY;
  const fallback = () => local.defaultTheme ?? "system";

  const [theme, setThemeSignal] = createSignal<Theme>(fallback());
  const [system, setSystem] = createSignal<ResolvedTheme>(systemTheme());

  const resolvedTheme: Accessor<ResolvedTheme> = () =>
    theme() === "system" ? system() : (theme() as ResolvedTheme);

  const apply = () => {
    if (typeof document === "undefined") return;
    const dark = resolvedTheme() === "dark";
    document.documentElement.classList.toggle("dark", dark);
    syncThemeColor();
  };

  const setTheme = (next: Theme) => {
    setThemeSignal(next);
    try {
      localStorage.setItem(storageKey(), next);
    } catch {
      // Private regime: No choice will be retained, but the current session is in session.
    }
    apply();
  };

  const toggle = () => setTheme(resolvedTheme() === "dark" ? "light" : "dark");

  onMount(() => {
    let stored: string | null = null;
    try {
      stored = localStorage.getItem(storageKey());
    } catch {
      stored = null;
    }
    if (stored === "light" || stored === "dark" || stored === "system") setThemeSignal(stored);
    apply();

    const query = window.matchMedia("(prefers-color-scheme: dark)");
    const onSystemChange = () => {
      setSystem(query.matches ? "dark" : "light");
      apply();
    };
    query.addEventListener("change", onSystemChange);
    onCleanup(() => query.removeEventListener("change", onSystemChange));
  });

  const context: ThemeContextValue = { theme, resolvedTheme, setTheme, toggle };

  return (
    <ThemeContext.Provider value={context}>
      <script innerHTML={themeInitScript(storageKey(), fallback())} />
      <div data-slot="theme-provider" class={cn("contents", local.class)} {...rest}>
        {local.children}
      </div>
    </ThemeContext.Provider>
  );
}

/** The current topic and the ways to change it. Outside the provider, it’s a mistake. */
export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("[stele-ui]: `useTheme` available only inside `ThemeProvider`");
  }
  return context;
}

export type ThemeToggleProps = ComponentProps<"button"> & {
  class?: string;
};

/** The light and dark theme switch. */
export function ThemeToggle(props: ThemeToggleProps) {
  const context = useTheme();
  const [local, rest] = splitProps(props, ["class", "title", "aria-label"]);

  const isDark = () => context.resolvedTheme() === "dark";

  return (
    <button
      data-slot="theme-toggle"
      type="button"
      aria-pressed={isDark()}
      aria-label={local["aria-label"] ?? (isDark() ? "Switch to light theme" : "Switch to dark theme")}
      title={local.title ?? local["aria-label"] ?? (isDark() ? "Light theme" : "Dark theme")}
      onClick={() => context.toggle()}
      class={cn(
        "inline-flex size-icon-btn shrink-0 items-center justify-center rounded-xs",
        "text-muted-foreground transition-colors duration-fast ease-out",
        "hover:bg-tag hover:text-foreground",
        local.class,
      )}
      {...rest}
    >
      <Show when={isDark()} fallback={<Moon class="size-4" aria-hidden="true" />}>
        <Sun class="size-4" aria-hidden="true" />
      </Show>
    </button>
  );
}
