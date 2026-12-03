/**
 * A SOURCE OF DOKS
 * ────────────────────────────────────────────────────────────────────────────
 * The list of components in the dock isn’t hard to read: it’s completely out of the box
 * `src/data/registry.json`, which collects `pnpm gen` from `tools/manifest.json`
 * And the real ones,
 * Catalogue.
 *
 * Navigation knows about two languages (in the English language(`lib/i18n`): The Russian version lives in the ground,
 * English - Under `/en`Language affects signatures, references and which
 * Pages are written: English component page appears
 * Only when her file is in `src/content/components/en/`.
 *
 * The file is imported by both Astro pages and Solid Island, so it’s not here
 * Nothing but clean functions and types: none `window`, neither `document`.
 */

import {
  components as registryComponents,
  counts as registryCounts,
  groups as registryGroups,
  version as registryVersion,
} from "../data/registry.json";
import {
  DEFAULT_LOCALE,
  localizePath,
  stripLocale,
  translate,
  type Locale,
} from "./i18n";

/** The field of the register on which the dock is based (the rest is for machines). */
export type RegistryComponent = {
  id: string;
  name: string;
  group: string;
  description: string;
  keywords: string[];
  status: string;
  since: string | null;
  docs: string | null;
};

export type RegistryGroup = {
  id: string;
  title: string;
  count: number;
};

/** Navigation Element: Register + calculated href. */
export type NavComponent = RegistryComponent & {
  /** Human name: `card` → `Card`. */
  label: string;
  href: string;
  /** Whether there’s a MDX on that locoline disc, you can’t lead anywhere without it. */
  documented: boolean;
};

export type NavGroup = {
  id: string;
  title: string;
  /** Short title without the second half: “Fundation / Core“ ♪ Core. */
  shortTitle: string;
  components: NavComponent[];
};

/** Search metadata from the component pages. */
export type ComponentMeta = { description?: string; keywords?: string[] };

export type NavOptions = {
  locale?: Locale;
  meta?: Map<string, ComponentMeta>;
};

const components = registryComponents as RegistryComponent[];
const groups = registryGroups as RegistryGroup[];

/** The library’s version is found in the basement, in the metathetes, and in the JSON-LD. */
export const VERSION: string = registryVersion;

export const COUNTS = registryCounts;

const RUSSIAN_GROUP_TITLES: Record<string, string> = {
  foundation: "Основа",
  forms: "Формы",
  overlays: "Диалоги и меню",
  navigation: "Навигация и вёрстка",
  data: "Данные",
  feedback: "Уведомления и статусы",
  ai: "Чат с ИИ",
};

const DEFAULT_BASE = import.meta.env.BASE_URL ?? "/";

/** Normalizes `base`: `"/stele-ui"` → `"/stele-ui"`, `"/"` → `""`. */
function stripBase(base: string): string {
  if (!base || base === "/") return "";
  return `/${base.replace(/^\/+|\/+$/g, "")}`;
}

/**
 * Cleans up `base` from the path and the tail slash: `/stele-ui/components/button/` →
 * `/components/button`.
 *
 * All you need is to compare the current address to the internal links:
 * GitHub Pages sub-catalogue `Astro.url.pathname` starts with
 * `/stele-ui`, and without that normalization, the bread crumbs were too much
 * The segment, and the active sidebar point, it didn’t light up.
 */
export function pathWithoutBase(pathname: string, base: string = DEFAULT_BASE): string {
  const prefix = stripBase(base);
  const hasBase = prefix && (pathname === prefix || pathname.startsWith(prefix + "/"));
  const withoutBase = hasBase ? pathname.slice(prefix.length) : pathname;
  const normalized = withoutBase.replace(/\/+$/, "");
  return normalized === "" ? "/" : normalized;
}

/**
 * Collecting internal link with account `base`, so the doc works the same way
 * And the original domain and the GitHub Pages(`/stele-ui`).
 */
export function href(path: string, base: string = DEFAULT_BASE): string {
  const prefix = stripBase(base);
  if (!path || path === "/") return prefix || "/";
  return `${prefix}/${path.replace(/^\/+/, "")}`;
}

/**
 * Reference to the appropriate language page: `localizedHref("/docs/theming", "en")` →
 * `/en/docs/theming` (plus the publication base, if any).
 */
export function localizedHref(
  path: string,
  locale: Locale = DEFAULT_LOCALE,
  base: string = DEFAULT_BASE,
): string {
  return href(localizePath(path, locale), base);
}

/**
 * The address of the same page in another language is considered from the actual address,
 * So it’s also good for `hreflang`, and for the language switch: the publication base
 * It’s already inside `pathname` and the second time is not added.
 */
export function localeHref(
  pathname: string,
  locale: Locale = DEFAULT_LOCALE,
  base: string = DEFAULT_BASE,
): string {
  const { path } = stripLocale(pathWithoutBase(pathname, base));
  return localizedHref(path, locale, base);
}

/** `card` → `Card`, `input-otp` → `InputOtp`, `data-table` → `DataTable`. */
export function humanize(id: string): string {
  return id
    .split(/[-_]/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");
}


/**
 * Sidebar group configuration of components.
 *
 * @param documentsedIds id, for which there is a MDX page **this**
 *        A blank list — legal status: English pages
 *        Other groups write, and before they come, English navigation is simply
 *        “Soon“ marks the components.
 */
export function buildNavGroups(
  documentedIds: Iterable<string> = [],
  options: NavOptions = {},
): NavGroup[] {
  const locale = options.locale ?? DEFAULT_LOCALE;
  const documented = new Set(documentedIds);

  return groups.map((group) => {
    const title = locale === "ru" ? (RUSSIAN_GROUP_TITLES[group.id] ?? group.title) : group.title;
    return {
      id: group.id,
      title,
      shortTitle: title,
      components: components
        .filter((component) => component.group === group.id)
        .map((component) => {
          const meta = options.meta?.get(component.id);
          return {
            ...component,
            description: meta?.description ?? (locale === "ru" ? "" : component.description),
            keywords: meta?.keywords ?? (locale === "ru" ? [] : component.keywords),
            label: component.name || humanize(component.id),
            href: localizedHref(`components/${component.id}`, locale),
            documented: documented.has(component.id),
          };
        })
        .sort((a, b) => a.label.localeCompare(b.label, "en")),
    };
  });
}

/** A flat search list and a catalogue. */
export function buildNavComponents(
  documentedIds: Iterable<string> = [],
  options: NavOptions = {},
): NavComponent[] {
  return buildNavGroups(documentedIds, options).flatMap((group) => group.components);
}

/* ────────────────────────────────────────────────────────────────────────────
   THE TANK OF NAVIGATION

   Leads to sections that always exist — unlike pages
   The components that are written by other groups.
   ──────────────────────────────────────────────────────────────────────────── */

export type NavLink = {
  href: string;
  label: string;
  description?: string;
  /** Id section — The page finds the key of the dictionary (`guide.<id>.label`). */
  id?: GuideId | "blocks";
};

/** The sections of the docs and the paths to them: the path one, the signatures by language. */
export const GUIDE_IDS = [
  "installation", "agent-skill", "theming", "components", "accessibility",
  "shadcn-solidjs", "solidjs-forms", "solidjs-data-table",
] as const;

export type GuideId = (typeof GUIDE_IDS)[number];

export const GUIDE_PATHS: Record<GuideId, string> = {
  installation: "/docs/installation",
  "agent-skill": "/docs/agent-skill",
  theming: "/docs/theming",
  components: "/docs/components",
  accessibility: "/docs/accessibility",
  "shadcn-solidjs": "/docs/shadcn-solidjs",
  "solidjs-forms": "/docs/solidjs-forms",
  "solidjs-data-table": "/docs/solidjs-data-table",
};

export function guideNav(locale: Locale = DEFAULT_LOCALE): NavLink[] {
  return GUIDE_IDS.map((id) => ({
    id,
    href: localizedHref(GUIDE_PATHS[id], locale),
    label: translate(locale, `guide.${id}.label`),
    description: translate(locale, `guide.${id}.description`),
  }));
}

export function headerNav(locale: Locale): NavLink[] {
  return [
    ...guideNav(locale).filter(({ id }) => id === "installation" || id === "components"),
    { id: "blocks", href: localizedHref("/blocks", locale), label: translate(locale, "guide.blocks.label") },
  ];
}

/** The id group is for bread crumbs and the list of contents. */
export function groupById(id: string, options: NavOptions = {}): NavGroup | undefined {
  return buildNavGroups([], options).find((group) => group.id === id);
}
