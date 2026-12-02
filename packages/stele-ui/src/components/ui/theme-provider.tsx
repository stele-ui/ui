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

/** Выбор пользователя: конкретная тема или следование системе. */
export type Theme = "light" | "dark" | "system";
/** Фактически применённая тема — без «system». */
export type ResolvedTheme = "light" | "dark";

export const THEME_STORAGE_KEY = "stele-theme";

type ThemeContextValue = {
  theme: Accessor<Theme>;
  resolvedTheme: Accessor<ResolvedTheme>;
  setTheme: (theme: Theme) => void;
  toggle: () => void;
};

const ThemeContext = createContext<ThemeContextValue>();

/** Системная тема. Вне браузера — светлая: SSR не знает о настройках пользователя. */
function systemTheme(): ResolvedTheme {
  if (typeof window === "undefined" || !window.matchMedia) return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

/**
 * `<meta name="theme-color">` берётся из вычисленного `--background`,
 * а не из hex в коде: тема — единственный источник истины о фоне, и при
 * смене токена адресная строка не разъедется с интерфейсом.
 */
function syncThemeColor(): void {
  if (typeof document === "undefined") return;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (!meta) return;

  const background = getComputedStyle(document.documentElement)
    .getPropertyValue("--background")
    .trim();

  // Стили ещё не подгружены (инлайн-скрипт в <head>) — meta не трогаем,
  // чтобы не записать пустое значение.
  if (background) meta.setAttribute("content", background);
}

/** Инлайн-скрипт до первой отрисовки: иначе тёмная тема «вспыхивает» светлым. */
function themeInitScript(storageKey: string, fallback: Theme): string {
  // В SSR HTML-парсер читает содержимое script раньше JS, поэтому одного JSON-экранирования мало.
  const keyJson = JSON.stringify(storageKey).replace(/</g, "\\u003c");
  const fallbackJson = JSON.stringify(fallback).replace(/</g, "\\u003c");
  return `(function(){try{var k=${keyJson};var f=${fallbackJson};var s=localStorage.getItem(k)||f;var m=window.matchMedia("(prefers-color-scheme: dark)").matches;var d=s==="dark"||(s!=="light"&&m);document.documentElement.classList.toggle("dark",d);var t=document.querySelector('meta[name="theme-color"]');if(t){var c=getComputedStyle(document.documentElement).getPropertyValue("--background").trim();if(c)t.setAttribute("content",c);}}catch(e){}})();`;
}

export type ThemeProviderProps = ComponentProps<"div"> & {
  /** Тема, если в хранилище пусто. По умолчанию — как в системе. */
  defaultTheme?: Theme;
  /** Ключ localStorage. */
  storageKey?: string;
  /** Содержимое `<noscript>`-предупреждения не требуется — тема работает и без JS. */
  class?: string;
};

/**
 * Тёмная тема через класс `.dark` на `<html>` — тот же селектор, что
 * в `theme.css` (`@custom-variant dark (&:is(.dark *))`).
 *
 * Порядок работы:
 * 1. SSR отдаёт инлайн-скрипт **до** первой отрисовки: класс ставится из
 *    `localStorage`, иначе из `prefers-color-scheme` — вспышки нет;
 * 2. провайдер читает то же значение в контекст и слушает систему, пока
 *    выбран режим `system`;
 * 3. `setTheme` пишет выбор в `localStorage` и обновляет `theme-color`.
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
      // Приватный режим: выбор не сохранится, но текущая сессия работает.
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

/** Текущая тема и способы её переключить. Вне провайдера — ошибка. */
export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("[stele-ui]: `useTheme` доступен только внутри `ThemeProvider`");
  }
  return context;
}

export type ThemeToggleProps = ComponentProps<"button"> & {
  class?: string;
};

/** Кнопка-переключатель светлой и тёмной темы. */
export function ThemeToggle(props: ThemeToggleProps) {
  const context = useTheme();
  const [local, rest] = splitProps(props, ["class", "title", "aria-label"]);

  const isDark = () => context.resolvedTheme() === "dark";

  return (
    <button
      data-slot="theme-toggle"
      type="button"
      aria-pressed={isDark()}
      aria-label={local["aria-label"] ?? (isDark() ? "Включить светлую тему" : "Включить тёмную тему")}
      title={local.title ?? local["aria-label"] ?? (isDark() ? "Светлая тема" : "Тёмная тема")}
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
